import { Router } from "express";
import { env } from "../config/env.js";
import { requireAuth } from "../middleware/auth.js";
import { AgentRun } from "../models/AgentRun.js";
import { GmailService } from "../services/GmailService.js";

export const gmailIntegrationRoutes = Router();
const gmailService = new GmailService();

gmailIntegrationRoutes.get("/status", requireAuth, async (req, res, next) => {
  try {
    res.json(await gmailService.getStatus(req.userId!));
  } catch (error) {
    next(error);
  }
});

gmailIntegrationRoutes.post("/connect-url", requireAuth, async (req, res, next) => {
  try {
    res.json({ url: gmailService.getAuthUrl(req.userId!) });
  } catch (error) {
    next(error);
  }
});

gmailIntegrationRoutes.get("/callback", async (req, res) => {
  try {
    const { code, state } = req.query;
    if (typeof code !== "string" || typeof state !== "string") {
      res.redirect(`${env.clientOrigin}/profile?gmail=missing_code`);
      return;
    }

    await gmailService.handleCallback(code, state);
    res.redirect(`${env.clientOrigin}/profile?gmail=connected`);
  } catch (error) {
    const message = encodeURIComponent(error instanceof Error ? error.message : "gmail_connection_failed");
    res.redirect(`${env.clientOrigin}/profile?gmail=error&message=${message}`);
  }
});

gmailIntegrationRoutes.post("/disconnect", requireAuth, async (req, res, next) => {
  try {
    await gmailService.disconnect(req.userId!);
    res.json({ connected: false });
  } catch (error) {
    next(error);
  }
});

gmailIntegrationRoutes.post("/scan-now", requireAuth, async (req, res, next) => {
  const run = await AgentRun.create({
    agentName: "GmailScanAgent",
    status: "running",
    startedAt: new Date(),
    summary: "Manual Gmail scan started.",
    actions: ["User requested Gmail scan from Jobipply settings."]
  });

  try {
    const result = await gmailService.scanUser(req.userId!);
    run.status = "success";
    run.summary = `Manual Gmail scan complete: ${result.scanned} scanned, ${result.stored} stored, ${result.updated} status updates.`;
    run.finishedAt = new Date();
    await run.save();
    res.json(result);
  } catch (error) {
    run.status = "failed";
    run.error = error instanceof Error ? error.message : "Unknown Gmail scan error";
    run.summary = "Manual Gmail scan failed.";
    run.finishedAt = new Date();
    await run.save();
    next(error);
  }
});
