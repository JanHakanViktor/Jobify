import mongoose, { Schema, Types } from "mongoose";

export interface IApplicationReview {
  user: Types.ObjectId;
  application: Types.ObjectId;
  jobSnapshot: Record<string, unknown>;
  profileSnapshot: Record<string, unknown>;
  coverLetter: string;
  reviewerNotes: string;
  status: "pending" | "approved" | "rejected";
  safetyChecklist: {
    userEditedAllowed: boolean;
    noAutoSubmit: boolean;
    noUnverifiedClaims: boolean;
  };
  approvedAt?: Date;
  rejectedAt?: Date;
}

const applicationReviewSchema = new Schema<IApplicationReview>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    application: { type: Schema.Types.ObjectId, ref: "Application", required: true },
    jobSnapshot: { type: Schema.Types.Mixed, required: true },
    profileSnapshot: { type: Schema.Types.Mixed, required: true },
    coverLetter: { type: String, required: true },
    reviewerNotes: { type: String, default: "" },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    safetyChecklist: {
      userEditedAllowed: { type: Boolean, default: true },
      noAutoSubmit: { type: Boolean, default: true },
      noUnverifiedClaims: { type: Boolean, default: true }
    },
    approvedAt: { type: Date },
    rejectedAt: { type: Date }
  },
  { timestamps: true }
);

export const ApplicationReview = mongoose.model<IApplicationReview>("ApplicationReview", applicationReviewSchema);
