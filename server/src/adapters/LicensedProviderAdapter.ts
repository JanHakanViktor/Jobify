import type { JobSourceAdapter, NormalizedJob, SourceSettings } from "../types/jobSource.js";

export class LicensedProviderAdapter implements JobSourceAdapter<unknown> {
  name = "LicensedProviderAdapter";
  type = "licensed_provider" as const;

  isEnabled(settings: SourceSettings) {
    return settings.sources[this.name] ?? false;
  }

  async fetchJobs(): Promise<unknown[]> {
    // TODO: Integrate licensed job data providers instead of scraping LinkedIn, Indeed, or protected sites.
    return [];
  }

  normalizeJob(): NormalizedJob {
    throw new Error("Licensed provider normalization is a placeholder.");
  }
}
