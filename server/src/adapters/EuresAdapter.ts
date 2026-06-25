import type { JobSourceAdapter, NormalizedJob, SourceSettings } from "../types/jobSource.js";

export class EuresAdapter implements JobSourceAdapter<unknown> {
  name = "EuresAdapter";
  type = "api" as const;

  isEnabled(settings: SourceSettings) {
    return settings.sources[this.name] ?? false;
  }

  async fetchJobs(): Promise<unknown[]> {
    // TODO: Integrate EURES jobs through an approved API/data access path.
    return [];
  }

  normalizeJob(): NormalizedJob {
    throw new Error("EURES normalization is a placeholder.");
  }
}
