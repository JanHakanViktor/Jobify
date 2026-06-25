export type JobSourceType = "api" | "rss" | "career_page" | "licensed_provider" | "mock" | "manual";

export type RemotePreference = "remote" | "hybrid" | "onsite" | "any";

export interface SourceSettings {
  sources: Record<string, boolean>;
  roleKeywords: string[];
  locations: string[];
  remotePreference: RemotePreference;
  minimumMatchScore: number;
}

export interface NormalizedJob {
  source: string;
  sourceType: JobSourceType;
  sourceUrl: string;
  title: string;
  company: string;
  location: string;
  remote: RemotePreference;
  description: string;
  requirements: string[];
  salaryRange?: string;
  employmentType: string;
  discoveredAt: Date;
  raw?: unknown;
}

export interface JobSourceAdapter<RawJob = unknown> {
  name: string;
  type: JobSourceType;
  isEnabled(settings: SourceSettings): boolean;
  fetchJobs(settings: SourceSettings): Promise<RawJob[]>;
  normalizeJob(rawJob: RawJob): NormalizedJob;
}
