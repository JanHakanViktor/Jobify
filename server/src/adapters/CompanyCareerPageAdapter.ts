import type { JobSourceAdapter, NormalizedJob, SourceSettings } from "../types/jobSource.js";

export class CompanyCareerPageAdapter implements JobSourceAdapter<unknown> {
  name = "CompanyCareerPageAdapter";
  type = "career_page" as const;

  isEnabled(settings: SourceSettings) {
    return settings.sources[this.name] ?? false;
  }

  async fetchJobs(): Promise<unknown[]> {
    // TODO: Pull only from explicitly allowed company career pages with permission-friendly feeds or APIs.
    return [];
  }

  normalizeJob(): NormalizedJob {
    throw new Error("Company career page normalization is a placeholder.");
  }
}
