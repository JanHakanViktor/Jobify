import cors from "cors";
import express from "express";
import morgan from "morgan";
import { env } from "./config/env.js";
import { applicationReviewRoutes } from "./routes/applicationReviewRoutes.js";
import { applicationRoutes } from "./routes/applicationRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { dashboardRoutes } from "./routes/dashboardRoutes.js";
import { gmailIntegrationRoutes } from "./routes/gmailIntegrationRoutes.js";
import { jobRoutes } from "./routes/jobRoutes.js";
import { profileRoutes } from "./routes/profileRoutes.js";

export const app = express();

app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "jobipply-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/application-reviews", applicationReviewRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/integrations/gmail", gmailIntegrationRoutes);

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  const message = error instanceof Error ? error.message : "Unexpected server error.";
  res.status(500).json({ message });
});
