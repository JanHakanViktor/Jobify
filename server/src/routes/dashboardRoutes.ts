import { Router } from "express";
import { JobScoringAgent } from "../agents/JobScoringAgent.js";
import { requireAuth } from "../middleware/auth.js";
import { Application } from "../models/Application.js";
import { ApplicationEvent } from "../models/ApplicationEvent.js";
import { Job } from "../models/Job.js";
import { UserProfile } from "../models/UserProfile.js";

export const dashboardRoutes = Router();
const scoringAgent = new JobScoringAgent();

dashboardRoutes.use(requireAuth);

dashboardRoutes.get("/", async (req, res, next) => {
  try {
    const [profile, jobs, applications, recentEvents] = await Promise.all([
      UserProfile.findOne({ user: req.userId }),
      Job.find({ ignoredBy: { $ne: req.userId } }).sort({ discoveredAt: -1 }).limit(25),
      Application.find({ user: req.userId }).populate("job").sort({ updatedAt: -1 }),
      ApplicationEvent.find({ user: req.userId }).sort({ createdAt: -1 }).limit(10)
    ]);

    const scoredJobs = jobs.map((job) => ({ ...job.toObject(), matchScore: scoringAgent.score(job, profile) }));
    const highMatchJobs = scoredJobs.filter((job) => job.matchScore >= 75).slice(0, 5);
    const newlyDiscoveredJobs = scoredJobs.slice(0, 5);
    const applicationsNeedingReview = applications.filter((app) => app.status === "pending_review");

    res.json({
      newlyDiscoveredJobs,
      highMatchJobs,
      applicationsNeedingReview,
      applications,
      recentEvents,
      counts: {
        jobs: scoredJobs.length,
        highMatchJobs: highMatchJobs.length,
        applications: applications.length,
        needsReview: applicationsNeedingReview.length
      }
    });
  } catch (error) {
    next(error);
  }
});
