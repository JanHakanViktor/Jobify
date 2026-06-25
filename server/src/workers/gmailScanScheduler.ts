import { GmailService } from "../services/GmailService.js";
import { AgentRun } from "../models/AgentRun.js";
import { env } from "../config/env.js";

let timer: NodeJS.Timeout | undefined;

export function startGmailScanScheduler() {
  const scan = async () => {
    const run = await AgentRun.create({
      agentName: "GmailScanAgent",
      status: "running",
      startedAt: new Date(),
      summary: "Scheduled Gmail scan started.",
      actions: ["Scanning enabled Gmail connections with read-only Gmail API access."]
    });

    try {
      const result = await new GmailService().scanAllEnabled();
      run.status = "success";
      run.summary = `Scheduled Gmail scan complete: ${result.scanned} scanned, ${result.stored} stored, ${result.updated} status updates.`;
      run.finishedAt = new Date();
      await run.save();
    } catch (error) {
      run.status = "failed";
      run.error = error instanceof Error ? error.message : "Unknown Gmail scan error";
      run.summary = "Scheduled Gmail scan failed.";
      run.finishedAt = new Date();
      await run.save();
      console.error(error);
    }
  };

  if (env.gmailScanRunOnStart) {
    scan();
  }

  timer = setInterval(scan, env.gmailScanIntervalMinutes * 60 * 1000);
  console.log(`GmailScanAgent scheduled every ${env.gmailScanIntervalMinutes} minutes.`);
}

export function stopGmailScanScheduler() {
  if (timer) clearInterval(timer);
}
