import mongoose, { Schema, Types } from "mongoose";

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

export interface IApplication {
  user: Types.ObjectId;
  job: Types.ObjectId;
  status: ApplicationStatus;
  generatedCoverLetter: string;
  editedCoverLetter: string;
  notes: string;
}

const applicationSchema = new Schema<IApplication>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    status: {
      type: String,
      enum: [
        "new",
        "saved",
        "drafted",
        "pending_review",
        "approved",
        "ready_to_submit",
        "applied",
        "confirmation_received",
        "interview",
        "assessment",
        "rejected",
        "offer",
        "ignored"
      ],
      default: "new"
    },
    generatedCoverLetter: { type: String, default: "" },
    editedCoverLetter: { type: String, default: "" },
    notes: { type: String, default: "" }
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, job: 1 }, { unique: true });

export const Application = mongoose.model<IApplication>("Application", applicationSchema);
