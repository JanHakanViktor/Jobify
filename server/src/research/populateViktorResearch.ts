import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { AgentRun } from "../models/AgentRun.js";
import { Job } from "../models/Job.js";
import { User } from "../models/User.js";
import { UserProfile } from "../models/UserProfile.js";
import { env } from "../config/env.js";
import { JobScoringAgent } from "../agents/JobScoringAgent.js";
import type { IJob } from "../models/Job.js";

interface JobTechHit {
  id: string;
  webpage_url?: string;
  headline?: string;
  application_deadline?: string;
  description?: {
    text?: string;
  };
  employer?: {
    name?: string;
    workplace?: string;
    url?: string;
  };
  application_details?: {
    url?: string;
    via_af?: boolean;
  };
  working_hours_type?: {
    label?: string;
  };
  salary_type?: {
    label?: string;
  };
  salary_description?: string;
  workplace_address?: {
    city?: string;
    municipality?: string;
    region?: string;
    country?: string;
  };
  must_have?: {
    skills?: Array<{ label?: string }>;
  };
  nice_to_have?: {
    skills?: Array<{ label?: string }>;
  };
  publication_date?: string;
  experience_required?: boolean;
}

interface JobTechResponse {
  hits: JobTechHit[];
}

const profileFacts = {
  email: process.env.TARGET_USER_EMAIL ?? "demo@jobipply.local",
  name: "Viktor Petersson",
  resumeText: [
    "Junior frontend/full-stack developer based in Gothenburg, Sweden.",
    "Recently completed a full-stack internship at PayZlip, working with React, TypeScript, Node.js, NestJS, REST APIs, API integrations, authentication with bearer tokens, and frontend views for a real-time payroll system.",
    "Frontend-focused profile with React, TypeScript, Next.js, HTML, CSS, Tailwind CSS, Material UI, accessibility, responsive UI, and API integration experience.",
    "Full-stack project experience includes OneSeatLeague, a deployed real-time F1 telemetry platform using React, TypeScript, Material UI, Node.js, NestJS, Socket.IO, MongoDB, Vercel, and Railway.",
    "Other projects include a Next.js/TypeScript e-commerce webshop with Prisma/SQL and MUI, a tested recipe finder using TheMealDB API, Prisma, SQLite, Cypress and TDD, and a TypeScript browser game.",
    "Previous product-development and buying experience at NA-KD contributes product thinking, user focus, planning, supplier/stakeholder communication, logistics awareness, and detail-oriented delivery.",
    "Education includes Higher Vocational Education in Frontend Development at Medieinstitutet, a Bachelor's Degree in Product Development and Entrepreneurship from The Swedish School of Textiles, and exchange studies in Business Administration at Inha University."
  ].join("\n\n"),
  skills: [
    "React",
    "TypeScript",
    "Next.js",
    "JavaScript",
    "HTML",
    "CSS",
    "Tailwind CSS",
    "Material UI",
    "Node.js",
    "NestJS",
    "REST APIs",
    "Authentication",
    "MongoDB",
    "MySQL",
    "SQLite",
    "Prisma",
    "Socket.IO",
    "Vitest",
    "Cypress",
    "TDD",
    "Docker",
    "Git",
    "GitHub",
    "Vercel",
    "Railway",
    "Accessibility",
    "Responsive UI",
    "Agile/Scrum",
    "LLM-Assisted Development",
    "Product Development"
  ],
  experienceSummary:
    "Junior frontend/full-stack developer with internship experience building React/TypeScript views, Node.js/NestJS services, REST API integrations and real-time product features. Strong product-development background and user-focused mindset.",
  preferredRoles: [
    "Junior Frontend Developer",
    "Frontend Developer",
    "React Developer",
    "Junior Full Stack Developer",
    "Full Stack Developer",
    "Web Developer",
    "TypeScript Developer"
  ],
  preferredLocations: ["Gothenburg", "Göteborg", "Remote", "Hybrid", "Stockholm", "Malmö", "Sweden"],
  coverLetterTemplate: [
    "Dear {{company}},",
    "",
    "My name is Viktor Petersson, and I am applying for the {{role}} position at {{company}}. I believe I could be a strong match for this role because I combine frontend development skills with product-development experience, business understanding and a practical user-focused mindset.",
    "",
    "Through my studies, internship and personal projects, I have built a foundation in accessible, usable and responsive interfaces. My main focus has been React, TypeScript, Next.js, Node.js and NestJS, with additional experience in HTML, CSS, Tailwind, Material UI, REST APIs, MongoDB, Prisma, testing and deployment workflows. For this role, the most relevant overlap is {{matchedSkills}}.",
    "",
    "During my full-stack developer internship at PayZlip, I worked on a real-time payroll system where I contributed to React and TypeScript frontend views, backend services, API integrations and authentication flows. That experience taught me the value of clear structure, readable code, asking good questions and understanding the business process behind a feature before implementing it.",
    "",
    "Before moving into software development, I studied textile product development and worked in product development and buying. That background shaped how I think about users, products, logistics, stakeholders and delivery. I bring that mindset into development by trying to build software that is useful, easy to navigate and grounded in real user needs.",
    "",
    "I am junior, but I am curious, calm, driven and eager to keep improving. I enjoy learning from more experienced developers, contributing where I can and taking ownership of the quality of my work.",
    "",
    "Thank you for taking the time to consider my application. I would be happy to tell you more about myself.",
    "",
    "Sincerely,",
    "Viktor Petersson"
  ].join("\n")
};

const queries = [
  "frontend developer react typescript",
  "junior frontend developer",
  "react developer",
  "fullstack developer react node",
  "next.js developer",
  "web developer typescript"
];

const seniorSignals = [
  /\bsenior\b/i,
  /\blead\b/i,
  /\bhead of\b/i,
  /\bprincipal\b/i,
  /\barchitect\b/i,
  /\bmanager\b/i,
  /\b10\s*\+?\s*(years|års|år)\b/i,
  /\b[6-9]\s*\+?\s*(years|års|år)\b/i,
  /\bminst\s*[5-9]\s*(års|år)\b/i,
  /\bminimum\s*[5-9]\s*years\b/i
];

const relevanceSignals = [
  /react/i,
  /typescript/i,
  /javascript/i,
  /frontend/i,
  /front-end/i,
  /fullstack/i,
  /full stack/i,
  /next\.?js/i,
  /node\.?js/i,
  /api/i,
  /web developer/i
];

async function main() {
  await mongoose.connect(env.mongoUri);

  const run = await AgentRun.create({
    agentName: "ViktorResearchPopulation",
    status: "running",
    startedAt: new Date(),
    summary: "Populate Viktor profile and real research jobs from approved public sources.",
    actions: [
      "Using Arbetsformedlingen JobSearch API for active Swedish job ads.",
      "Not scraping LinkedIn or Indeed, not bypassing logins/captchas, and not performing automated apply actions."
    ]
  });

  try {
    const user = await ensureUser();
    const profile = await UserProfile.findOneAndUpdate(
      { user: user._id },
      {
        user: user._id,
        resumeText: profileFacts.resumeText,
        skills: profileFacts.skills,
        experienceSummary: profileFacts.experienceSummary,
        preferredRoles: profileFacts.preferredRoles,
        preferredLocations: profileFacts.preferredLocations,
        remotePreference: "hybrid",
        salaryExpectations: "",
        workAuthorization: "Located in Sweden. Work authorization should be confirmed by Viktor before applying.",
        coverLetterTemplate: profileFacts.coverLetterTemplate,
        forbiddenClaims: [
          "senior developer",
          "lead developer",
          "architect",
          "10 years of experience",
          "expert in AWS",
          "expert in Kubernetes",
          "computer science degree",
          "work authorization outside Sweden"
        ],
        sourceSettings: {
          sources: {
            MockJobSourceAdapter: false,
            ArbetsformedlingenJobTechAdapter: true,
            EuresAdapter: false,
            CompanyCareerPageAdapter: false,
            LicensedProviderAdapter: false
          },
          roleKeywords: ["frontend", "React", "TypeScript", "Next.js", "full-stack", "Node.js"],
          locations: ["Göteborg", "Gothenburg", "Stockholm", "Malmö", "Remote", "Sweden"],
          remotePreference: "hybrid",
          minimumMatchScore: 55
        }
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    const hits = await fetchJobTechHits();
    run.actions.push(`Fetched ${hits.length} candidate ads from JobSearch API.`);

    const candidates = hits
      .filter(isRelevantJuniorToMidJob)
      .map(normalizeJobTechHit)
      .filter((job) => new JobScoringAgent().score(job as IJob, profile) >= profile.sourceSettings.minimumMatchScore)
      .slice(0, 14);

    let created = 0;
    let updated = 0;
    let deduped = 0;

    for (const candidate of candidates) {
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

      if (existing) {
        existing.set(candidate);
        await existing.save();
        updated += 1;
        deduped += 1;
      } else {
        await Job.create(candidate);
        created += 1;
      }
    }

    run.status = "success";
    run.finishedAt = new Date();
    run.summary = `Profile updated. ${created} jobs inserted, ${updated} existing jobs refreshed, ${deduped} duplicates handled.`;
    run.actions.push(`Kept ${candidates.length} junior-to-mid relevant ads after filtering and scoring.`);
    await run.save();

    console.log(run.summary);
    console.table(
      candidates.map((job) => ({
        title: job.title,
        company: job.company,
        location: job.location,
        sourceUrl: job.sourceUrl
      }))
    );
  } catch (error) {
    run.status = "failed";
    run.finishedAt = new Date();
    run.error = error instanceof Error ? error.message : "Unknown error";
    run.summary = "Viktor research population failed.";
    await run.save();
    throw error;
  } finally {
    await mongoose.disconnect();
  }
}

async function ensureUser() {
  const existingByEmail = await User.findOne({ email: profileFacts.email });
  if (existingByEmail) return existingByEmail;

  const firstUser = await User.findOne().sort({ createdAt: 1 });
  if (firstUser) return firstUser;

  return User.create({
    email: profileFacts.email,
    name: profileFacts.name,
    passwordHash: await bcrypt.hash("password123", 12)
  });
}

async function fetchJobTechHits() {
  const collected = new Map<string, JobTechHit>();

  for (const query of queries) {
    const url = new URL("https://jobsearch.api.jobtechdev.se/search");
    url.searchParams.set("q", query);
    url.searchParams.set("limit", "40");

    const response = await fetch(url, { headers: { accept: "application/json" } });
    if (!response.ok) {
      throw new Error(`JobSearch API failed for "${query}": ${response.status}`);
    }

    const data = (await response.json()) as JobTechResponse;
    for (const hit of data.hits ?? []) {
      collected.set(hit.id, hit);
    }
  }

  return [...collected.values()];
}

function isRelevantJuniorToMidJob(hit: JobTechHit) {
  const text = `${hit.headline ?? ""}\n${hit.description?.text ?? ""}`.toLowerCase();
  if (!hit.webpage_url || !hit.headline || !hit.description?.text) return false;
  if (seniorSignals.some((signal) => signal.test(text))) return false;
  if (!relevanceSignals.some((signal) => signal.test(text))) return false;
  return true;
}

function normalizeJobTechHit(hit: JobTechHit) {
  const city = hit.workplace_address?.city || hit.workplace_address?.municipality || hit.workplace_address?.region || "Sweden";
  const description = hit.description?.text ?? "";
  const requirements = [
    ...(hit.must_have?.skills ?? []),
    ...(hit.nice_to_have?.skills ?? [])
  ]
    .map((skill) => skill.label)
    .filter((skill): skill is string => Boolean(skill))
    .slice(0, 12);

  return {
    source: "Arbetsformedlingen JobSearch API",
    sourceType: "api" as const,
    sourceUrl: hit.webpage_url!,
    title: hit.headline!,
    company: hit.employer?.name || hit.employer?.workplace || "Unknown company",
    location: city,
    remote: inferRemote(description),
    description,
    requirements: requirements.length ? requirements : inferRequirements(description),
    salaryRange: hit.salary_description || hit.salary_type?.label,
    employmentType: hit.working_hours_type?.label || "Not specified",
    discoveredAt: hit.publication_date ? new Date(hit.publication_date) : new Date(),
    raw: {
      jobTechId: hit.id,
      applicationDeadline: hit.application_deadline,
      applicationUrl: hit.application_details?.url,
      employerUrl: hit.employer?.url,
      sourceNote: "Imported from Arbetsformedlingen JobSearch API for research. No scraping or automated apply."
    }
  };
}

function inferRemote(description: string) {
  if (/hybrid|remote|distans|work from home|hemifrån/i.test(description)) return "hybrid" as const;
  return "onsite" as const;
}

function inferRequirements(description: string) {
  return profileFacts.skills.filter((skill) => description.toLowerCase().includes(skill.toLowerCase())).slice(0, 10);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
