import mongoose, { Schema, Types } from "mongoose";

export interface IGmailConnection {
  user: Types.ObjectId;
  googleEmail: string;
  accessToken: string;
  refreshToken: string;
  scope: string;
  expiryDate?: number;
  lastScannedAt?: Date;
  lastHistoryId?: string;
  enabled: boolean;
}

const gmailConnectionSchema = new Schema<IGmailConnection>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    googleEmail: { type: String, required: true },
    accessToken: { type: String, required: true, select: false },
    refreshToken: { type: String, required: true, select: false },
    scope: { type: String, required: true },
    expiryDate: { type: Number },
    lastScannedAt: { type: Date },
    lastHistoryId: { type: String },
    enabled: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const GmailConnection = mongoose.model<IGmailConnection>("GmailConnection", gmailConnectionSchema);
