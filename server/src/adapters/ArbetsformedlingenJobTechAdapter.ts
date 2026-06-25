import type { JobSourceAdapter, NormalizedJob, SourceSettings } from "../types/jobSource.js";

interface JobTechHit {
  id: string;
  webpage_url?: string;
  headline?: string;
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
  application_deadline?: string;
}

interface JobTechResponse {
  hits?: JobTechHit[];
}

export class ArbetsformedlingenJobTechAdapter implements JobSourceAdapter<JobTechHit> {
  name = "ArbetsformedlingenJobTechAdapter";
  type = "api" as const;

  isEnabled(settings: SourceSettings) {
    return settings.sources[this.name] ?? false;
  }

  async fetchJobs(settings: SourceSettings): Promise<JobTechHit[]> {
    const queries = buildQueries(settings);
    const collected = new Map<string, JobTechHit>();

    for (const query of queries) {
      const url = new URL("https://jobsearch.api.jobtechdev.se/search");
      url.searchParams.set("q", query);
      url.searchParams.set("limit", "30");

      const response = await fetch(url, { headers: { accept: "application/json" } });
      if (!response.ok) {
        throw new Error(`JobTech API failed for "${query}" with status ${response.status}.`);
      }

      const data = (await response.json()) as JobTechResponse;
      for (const hit of data.hits ?? []) {
        if (isRelevantJuniorToMid(hit)) collected.set(hit.id, hit);
      }
    }

    return [...collected.values()].slice(0, 50);
  }

  normalizeJob(rawJob: JobTechHit): NormalizedJob {
    const description = rawJob.description?.text ?? "";
    const requirements = [
      ...(rawJob.must_have?.skills ?? []),
      ...(rawJob.nice_to_have?.skills ?? [])
    ]
      .map((skill) => skill.label)
      .filter((skill): skill is string => Boolean(skill))
      .slice(0, 12);

    return {
      source: this.name,
      sourceType: this.type,
      sourceUrl: rawJob.webpage_url ?? `https://arbetsformedlingen.se/platsbanken/annonser/${rawJob.id}`,
      title: rawJob.headline ?? "Untitled JobTech ad",
      company: rawJob.employer?.name || rawJob.employer?.workplace || "Unknown company",
      location:
        rawJob.workplace_address?.city ||
        rawJob.workplace_address?.municipality ||
        rawJob.workplace_address?.region ||
        rawJob.workplace_address?.country ||
        "Sweden",
      remote: /remote|hybrid|distans|hemifrån|work from home/i.test(description) ? "hybrid" : "onsite",
      description,
      requirements: requirements.length ? requirements : inferRequirements(description),
      salaryRange: rawJob.salary_description || rawJob.salary_type?.label,
      employmentType: rawJob.working_hours_type?.label || "Not specified",
      discoveredAt: rawJob.publication_date ? new Date(rawJob.publication_date) : new Date(),
      raw: {
        jobTechId: rawJob.id,
        applicationDeadline: rawJob.application_deadline,
        applicationUrl: rawJob.application_details?.url,
        employerUrl: rawJob.employer?.url,
        sourceNote: "Imported from Arbetsformedlingen JobSearch API. No scraping or automated apply."
      }
    };
  }
}

function buildQueries(settings: SourceSettings) {
  const roleKeywords = settings.roleKeywords.length ? settings.roleKeywords : ["frontend", "react", "typescript"];
  const baseQueries = [
    roleKeywords.join(" "),
    `junior ${roleKeywords.slice(0, 3).join(" ")}`,
    "frontend developer react typescript",
    "fullstack developer react node",
    "next.js developer",
    "webbutvecklare react"
  ];

  return [...new Set(baseQueries.map((query) => query.trim()).filter(Boolean))];
}

function isRelevantJuniorToMid(hit: JobTechHit) {
  const text = `${hit.headline ?? ""}\n${hit.description?.text ?? ""}`.toLowerCase();
  if (!hit.headline || !hit.description?.text) return false;
  if (!/(frontend|front-end|react|typescript|javascript|fullstack|full stack|next\.?js|node\.?js|webbutvecklare|systemutvecklare)/i.test(text)) {
    return false;
  }
  if (/\b(senior|lead|head of|principal|architect|manager)\b/i.test(text)) return false;
  if (/\b(10|9|8|7|6)\s*\+?\s*(years|års|år)\b/i.test(text)) return false;
  if (/\b(minst|minimum)\s*(5|6|7|8|9|10)\s*(års|år|years)\b/i.test(text)) return false;
  return true;
}

function inferRequirements(description: string) {
  return [
    "React",
    "TypeScript",
    "JavaScript",
    "HTML",
    "CSS",
    "Next.js",
    "Node.js",
    "REST APIs",
    "Accessibility"
  ].filter((skill) => description.toLowerCase().includes(skill.toLowerCase()));
}
