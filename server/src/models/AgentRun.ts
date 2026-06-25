import mongoose, { Schema } from "mongoose";

export interface IAgentRun {
  agentName: string;
  status: "running" | "success" | "failed";
  startedAt: Date;
  finishedAt?: Date;
  summary: string;
  actions: string[];
  error?: string;
}

const agentRunSchema = new Schema<IAgentRun>(
  {
    agentName: { type: String, required: true, index: true },
    status: { type: String, enum: ["running", "success", "failed"], default: "running" },
    startedAt: { type: Date, default: Date.now },
    finishedAt: { type: Date },
    summary: { type: String, default: "" },
    actions: { type: [String], default: [] },
    error: { type: String }
  },
  { timestamps: true }
);

export const AgentRun = mongoose.model<IAgentRun>("AgentRun", agentRunSchema);
