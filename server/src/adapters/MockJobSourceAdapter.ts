import type { JobSourceAdapter, NormalizedJob, SourceSettings } from "../types/jobSource.js";

type MockJob = Omit<NormalizedJob, "source" | "sourceType" | "discoveredAt">;

export class MockJobSourceAdapter implements JobSourceAdapter<MockJob> {
  name = "MockJobSourceAdapter";
  type = "mock" as const;

  isEnabled(settings: SourceSettings) {
    return settings.sources[this.name] ?? true;
  }

  async fetchJobs(settings: SourceSettings): Promise<MockJob[]> {
    const roles = settings.roleKeywords.length ? settings.roleKeywords : ["frontend", "full-stack"];
    const locations = settings.locations.length ? settings.locations : ["Stockholm", "Remote"];

    return [
      {
        sourceUrl: "https://mock.jobs/job/frontend-platform-engineer-nordcloud",
        title: `${roles.includes("react") ? "React" : "Frontend"} Platform Engineer`,
        company: "Nordcloud Studio",
        location: locations[0] ?? "Stockholm",
        remote: settings.remotePreference === "onsite" ? "hybrid" : "remote",
        description:
          "Build TypeScript-heavy product interfaces, reusable React components, and API integrations for a hiring workflow platform.",
        requirements: ["React", "TypeScript", "REST APIs", "Tailwind", "Product engineering"],
        salaryRange: "SEK 55,000-70,000/month",
        employmentType: "Full-time"
      },
      {
        sourceUrl: "https://mock.jobs/job/full-stack-typescript-aurora",
        title: "Full-Stack TypeScript Developer",
        company: "Aurora Talent Systems",
        location: locations[1] ?? "Remote",
        remote: "remote",
        description:
          "Own frontend features in React and backend services in Node.js for a data-rich recruitment analytics tool.",
        requirements: ["Node.js", "Express", "MongoDB", "React", "TypeScript"],
        salaryRange: "SEK 60,000-78,000/month",
        employmentType: "Full-time"
      },
      {
        sourceUrl: "https://mock.jobs/job/ui-engineer-greenbyte",
        title: "UI Engineer",
        company: "Greenbyte Labs",
        location: "Gothenburg",
        remote: "hybrid",
        description:
          "Create accessible frontend workflows for climate reporting software with a small product team.",
        requirements: ["Accessibility", "React", "Design systems", "Testing Library", "CSS"],
        salaryRange: "SEK 50,000-65,000/month",
        employmentType: "Full-time"
      }
    ];
  }

  normalizeJob(rawJob: MockJob): NormalizedJob {
    return {
      ...rawJob,
      source: this.name,
      sourceType: this.type,
      discoveredAt: new Date(),
      raw: rawJob
    };
  }
}
