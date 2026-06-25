import mongoose, { Schema, Types } from "mongoose";
import { defaultDiscoverySettings } from "../utils/defaultDiscoverySettings.js";

export interface IUserProfile {
  user: Types.ObjectId;
  resumeText: string;
  skills: string[];
  experienceSummary: string;
  preferredRoles: string[];
  preferredLocations: string[];
  remotePreference: "remote" | "hybrid" | "onsite" | "any";
  salaryExpectations: string;
  workAuthorization: string;
  coverLetterTemplate: string;
  forbiddenClaims: string[];
  sourceSettings: {
    sources: Record<string, boolean>;
    roleKeywords: string[];
    locations: string[];
    remotePreference: "remote" | "hybrid" | "onsite" | "any";
    minimumMatchScore: number;
  };
}

const discoveryDefaults = defaultDiscoverySettings();

const userProfileSchema = new Schema<IUserProfile>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    resumeText: { type: String, default: "" },
    skills: { type: [String], default: [] },
    experienceSummary: { type: String, default: "" },
    preferredRoles: { type: [String], default: [] },
    preferredLocations: { type: [String], default: [] },
    remotePreference: { type: String, enum: ["remote", "hybrid", "onsite", "any"], default: "any" },
    salaryExpectations: { type: String, default: "" },
    workAuthorization: { type: String, default: "" },
    coverLetterTemplate: {
      type: String,
      default: "Dear hiring team,\\n\\nI am interested in {{role}} at {{company}} because my background aligns with {{matchedSkills}}.\\n\\nBest regards,"
    },
    forbiddenClaims: { type: [String], default: [] },
    sourceSettings: {
      sources: { type: Map, of: Boolean, default: discoveryDefaults.sources },
      roleKeywords: { type: [String], default: discoveryDefaults.roleKeywords },
      locations: { type: [String], default: discoveryDefaults.locations },
      remotePreference: {
        type: String,
        enum: ["remote", "hybrid", "onsite", "any"],
        default: discoveryDefaults.remotePreference
      },
      minimumMatchScore: { type: Number, default: discoveryDefaults.minimumMatchScore }
    }
  },
  { timestamps: true }
);

export const UserProfile = mongoose.model<IUserProfile>("UserProfile", userProfileSchema);
