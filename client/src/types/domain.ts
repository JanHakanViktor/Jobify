export type RemotePreference = "remote" | "hybrid" | "onsite" | "any";

export type ApplicationStatus =
  | "new"
  | "saved"
  | "drafted"
  | "pending_review"
  | "approved"
  | "ready_to_submit"
  | "applied"
  | "confirmation_received"
  | "interview"
  | "assessment"
  | "rejected"
  | "offer"
  | "ignored";

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface SourceSettings {
  sources: Record<string, boolean>;
  roleKeywords: string[];
  locations: string[];
  remotePreference: RemotePreference;
  minimumMatchScore: number;
}

export interface UserProfile {
  _id: string;
  resumeText: string;
  skills: string[];
  experienceSummary: string;
  preferredRoles: string[];
  preferredLocations: string[];
  remotePreference: RemotePreference;
  salaryExpectations: string;
  workAuthorization: string;
  coverLetterTemplate: string;
  forbiddenClaims: string[];
  sourceSettings: SourceSettings;
}

export interface Job {
  _id: string;
  source: string;
  sourceType: string;
  sourceUrl: string;
  title: string;
  company: string;
  location: string;
  remote: RemotePreference;
  description: string;
  requirements: string[];
  salaryRange?: string;
  employmentType: string;
  discoveredAt: string;
  matchScore: number;
  isSaved?: boolean;
  isIgnored?: boolean;
}

export interface Application {
  _id: string;
  job: Job;
  status: ApplicationStatus;
  generatedCoverLetter: string;
  editedCoverLetter: string;
  notes: string;
  updatedAt: string;
  createdAt: string;
}

export interface ApplicationEvent {
  _id: string;
  type: string;
  message: string;
  createdAt: string;
}

export interface ApplicationReview {
  _id: string;
  application: string | Application;
  jobSnapshot: Partial<Job>;
  profileSnapshot: Record<string, unknown>;
  coverLetter: string;
  reviewerNotes: string;
  status: "pending" | "approved" | "rejected";
}
