import mongoose, { Schema, Types } from "mongoose";
import type { JobSourceType, RemotePreference } from "../types/jobSource.js";

export interface IJob {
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
  savedBy: Types.ObjectId[];
  ignoredBy: Types.ObjectId[];
  raw?: unknown;
}

const jobSchema = new Schema<IJob>(
  {
    source: { type: String, required: true, index: true },
    sourceType: { type: String, enum: ["api", "rss", "career_page", "licensed_provider", "mock", "manual"], required: true },
    sourceUrl: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    remote: { type: String, enum: ["remote", "hybrid", "onsite", "any"], default: "any" },
    description: { type: String, required: true },
    requirements: { type: [String], default: [] },
    salaryRange: { type: String },
    employmentType: { type: String, default: "Full-time" },
    discoveredAt: { type: Date, default: Date.now },
    savedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
    ignoredBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
    raw: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
);

jobSchema.index({ sourceUrl: 1 }, { unique: true });
jobSchema.index({ company: 1, title: 1, location: 1 }, { unique: true });

export const Job = mongoose.model<IJob>("Job", jobSchema);
