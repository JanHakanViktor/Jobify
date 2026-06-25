import mongoose, { Schema, Types } from "mongoose";

export type EmailClassification =
  | "confirmation"
  | "recruiter_reply"
  | "interview"
  | "assessment"
  | "rejection"
  | "offer"
  | "unknown";

export interface IEmailMessage {
  user: Types.ObjectId;
  application?: Types.ObjectId;
  gmailMessageId?: string;
  threadId?: string;
  from: string;
  subject: string;
  body: string;
  classification: EmailClassification;
  receivedAt?: Date;
  snippet?: string;
}

const emailMessageSchema = new Schema<IEmailMessage>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    application: { type: Schema.Types.ObjectId, ref: "Application" },
    gmailMessageId: { type: String, index: true },
    threadId: { type: String },
    from: { type: String, required: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    classification: {
      type: String,
      enum: ["confirmation", "recruiter_reply", "interview", "assessment", "rejection", "offer", "unknown"],
      default: "unknown"
    },
    receivedAt: { type: Date },
    snippet: { type: String }
  },
  { timestamps: true }
);

emailMessageSchema.index({ user: 1, gmailMessageId: 1 }, { unique: true, sparse: true });

export const EmailMessage = mongoose.model<IEmailMessage>("EmailMessage", emailMessageSchema);
