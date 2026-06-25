import mongoose, { Schema, Types } from "mongoose";

export interface IApplicationEvent {
  user: Types.ObjectId;
  application?: Types.ObjectId;
  job?: Types.ObjectId;
  type: string;
  message: string;
  metadata?: Record<string, unknown>;
}

const applicationEventSchema = new Schema<IApplicationEvent>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    application: { type: Schema.Types.ObjectId, ref: "Application" },
    job: { type: Schema.Types.ObjectId, ref: "Job" },
    type: { type: String, required: true },
    message: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
);

export const ApplicationEvent = mongoose.model<IApplicationEvent>("ApplicationEvent", applicationEventSchema);
