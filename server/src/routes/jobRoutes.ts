import { Router } from "express";
import { Types } from "mongoose";
import { CoverLetterAgent } from "../agents/CoverLetterAgent.js";
import { JobDiscoveryAgent } from "../agents/JobDiscoveryAgent.js";
import { JobScoringAgent } from "../agents/JobScoringAgent.js";
import { requireAuth } from "../middleware/auth.js";
import { AgentRun } from "../models/AgentRun.js";
import { Application } from "../models/Application.js";
import { ApplicationEvent } from "../models/ApplicationEvent.js";
import { Job } from "../models/Job.js";
import { UserProfile } from "../models/UserProfile.js";
import { defaultDiscoverySettings } from "../utils/defaultDiscoverySettings.js";

export const jobRoutes = Router();
const scoringAgent = new JobScoringAgent();

jobRoutes.use(requireAuth);

jobRoutes.get("/", async (req, res, next) => {
  try {
    const profile = await UserProfile.findOne({ user: req.userId });
    const jobs = await Job.find({ ignoredBy: { $ne: req.userId } }).sort({ discoveredAt: -1 });
    const minimumScore = profile?.sourceSettings.minimumMatchScore ?? 0;

    const enriched = jobs
      .map((job) => {
        const matchScore = scoringAgent.score(job, profile);
        return {
          ...job.toObject(),
          matchScore,
          isSaved: job.savedBy.some((id) => id.equals(req.userId)),
          isIgnored: job.ignoredBy.some((id) => id.equals(req.userId))
        };
      })
      .filter((job) => job.matchScore >= minimumScore);

    res.json(enriched);
  } catch (error) {
    next(error);
  }
});

jobRoutes.post("/import", async (req, res, next) => {
  try {
    const agent = new JobDiscoveryAgent();
    const profile = await UserProfile.findOne({ user: req.userId });
    const settings = profile?.sourceSettings ?? defaultDiscoverySettings();
    const result = await agent.run(settings, "manual_fallback");
    res.status(202).json({
      message: "Fallback/admin discovery run completed. Scheduled discovery remains the primary workflow.",
      created: result.created,
      deduped: result.deduped
    });
  } catch (error) {
    next(error);
  }
});

jobRoutes.post("/capture-external", async (req, res, next) => {
  try {
    const { sourceUrl, title, company, location, description, applicationInstructions } = req.body as {
      sourceUrl?: string;
      title?: string;
      company?: string;
      location?: string;
      description?: string;
      applicationInstructions?: string;
    };

    if (!sourceUrl || !title || !company || !description) {
      res.status(400).json({
        message: "sourceUrl, title, company, and pasted description/application text are required."
      });
      return;
    }

    const source = inferExternalSource(sourceUrl);
    const fullDescription = [description, applicationInstructions && `Application instructions:\n${applicationInstructions}`]
      .filter(Boolean)
      .join("\n\n");
    const candidate = {
      source,
      sourceType: "manual" as const,
      sourceUrl,
      title,
      company,
      location: location || "Unknown",
      remote: inferRemote(fullDescription),
      description: fullDescription,
      requirements: inferRequirements(fullDescription),
      employmentType: "Not specified",
      discoveredAt: new Date(),
      raw: {
        captureMode: "manual_external_page_recreation",
        sourceNote:
          "User supplied URL and pasted page text. Jobipply did not scrape, log in, bypass captcha, or submit an application."
      }
    };

    const existing = await Job.findOne({
      $or: [
        { sourceUrl: candidate.sourceUrl },
        {
          company: new RegExp(`^${escapeRegExp(candidate.company)}$`, "i"),
          title: new RegExp(`^${escapeRegExp(candidate.title)}$`, "i"),
          location: new RegExp(`^${escapeRegExp(candidate.location)}$`, "i")
        }
      ]
    });

    const job = existing ? await Job.findByIdAndUpdate(existing._id, candidate, { new: true }) : await Job.create(candidate);

    await AgentRun.create({
      agentName: "ExternalJobCaptureAgent",
      status: "success",
      startedAt: new Date(),
      finishedAt: new Date(),
      summary: `${existing ? "Updated" : "Created"} manual external job capture for ${source}.`,
      actions: [
        `Captured ${title} at ${company}.`,
        "No scraping, login automation, captcha bypassing, or automated apply action was performed."
      ]
    });

    res.status(existing ? 200 : 201).json(job);
  } catch (error) {
    next(error);
  }
});

jobRoutes.get("/:id", async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404).json({ message: "Job not found." });
      return;
    }

    const profile = await UserProfile.findOne({ user: req.userId });
    res.json({
      ...job.toObject(),
      matchScore: scoringAgent.score(job, profile),
      isSaved: job.savedBy.some((id) => id.equals(req.userId)),
      isIgnored: job.ignoredBy.some((id) => id.equals(req.userId))
    });
  } catch (error) {
    next(error);
  }
});

jobRoutes.post("/:id/save", async (req, res, next) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { savedBy: req.userId }, $pull: { ignoredBy: req.userId } },
      { new: true }
    );
    if (!job) {
      res.status(404).json({ message: "Job not found." });
      return;
    }

    await upsertApplicationStatus(req.userId!, job._id, "saved");
    res.json(job);
  } catch (error) {
    next(error);
  }
});

jobRoutes.post("/:id/ignore", async (req, res, next) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { ignoredBy: req.userId }, $pull: { savedBy: req.userId } },
      { new: true }
    );
    if (!job) {
      res.status(404).json({ message: "Job not found." });
      return;
    }

    await upsertApplicationStatus(req.userId!, job._id, "ignored");
    res.json(job);
  } catch (error) {
    next(error);
  }
});

jobRoutes.post("/:id/generate-application", async (req, res, next) => {
  try {
    const [job, profile] = await Promise.all([
      Job.findById(req.params.id),
      UserProfile.findOne({ user: req.userId })
    ]);

    if (!job || !profile) {
      res.status(404).json({ message: "Job or profile not found." });
      return;
    }

    const agent = new CoverLetterAgent();
    const draft = agent.generate(job, profile);
    const application = await Application.findOneAndUpdate(
      { user: req.userId, job: job._id },
      {
        user: req.userId,
        job: job._id,
        status: "drafted",
        generatedCoverLetter: draft,
        editedCoverLetter: draft
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    await ApplicationEvent.create({
      user: req.userId,
      application: application._id,
      job: job._id,
      type: "draft_created",
      message: `Cover letter draft created for ${job.title}.`
    });

    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
});

async function upsertApplicationStatus(userId: Types.ObjectId, jobId: Types.ObjectId, status: "saved" | "ignored") {
  const application = await Application.findOneAndUpdate(
    { user: userId, job: jobId },
    { user: userId, job: jobId, status },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  await ApplicationEvent.create({
    user: userId,
    application: application._id,
    job: jobId,
    type: status,
    message: `Job ${status}.`
  });
}

function inferExternalSource(sourceUrl: string) {
  try {
    const hostname = new URL(sourceUrl).hostname.toLowerCase();
    if (hostname.includes("linkedin")) return "LinkedIn Manual Capture";
    if (hostname.includes("indeed")) return "Indeed Manual Capture";
    return `Manual Capture: ${hostname}`;
  } catch {
    return "Manual External Capture";
  }
}

function inferRemote(text: string) {
  if (/remote|hybrid|distans|hemifrån|work from home/i.test(text)) return "hybrid" as const;
  return "any" as const;
}

function inferRequirements(text: string) {
  return [
    "React",
    "TypeScript",
    "JavaScript",
    "HTML",
    "CSS",
    "Next.js",
    "Node.js",
    "REST APIs",
    "MongoDB",
    "SQL",
    "Accessibility",
    "Tailwind",
    "Material UI"
  ].filter((skill) => text.toLowerCase().includes(skill.toLowerCase()));
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
