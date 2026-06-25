import { createJobSourceAdapters } from "../adapters/index.js";
import { AgentRun } from "../models/AgentRun.js";
import { Job } from "../models/Job.js";
import { UserProfile } from "../models/UserProfile.js";
import { defaultDiscoverySettings } from "../utils/defaultDiscoverySettings.js";
import type { NormalizedJob, SourceSettings } from "../types/jobSource.js";

export class JobDiscoveryAgent {
  private adapters = createJobSourceAdapters();

  async run(settings: SourceSettings = defaultDiscoverySettings(), trigger = "schedule") {
    const run = await AgentRun.create({
      agentName: "JobDiscoveryAgent",
      status: "running",
      startedAt: new Date(),
      summary: `Job discovery started by ${trigger}.`,
      actions: []
    });

    let created = 0;
    let deduped = 0;

    try {
      for (const adapter of this.adapters) {
        if (!adapter.isEnabled(settings)) {
          run.actions.push(`Skipped disabled source ${adapter.name}.`);
          continue;
        }

        run.actions.push(`Fetching jobs from ${adapter.name}.`);
        const rawJobs = await adapter.fetchJobs(settings);
        run.actions.push(`${adapter.name} returned ${rawJobs.length} jobs.`);

        for (const rawJob of rawJobs) {
          const normalized = adapter.normalizeJob(rawJob);
          const inserted = await this.upsertNormalizedJob(normalized);
          if (inserted) created += 1;
          else deduped += 1;
        }
      }

      run.status = "success";
      run.summary = `Discovery complete: ${created} new jobs, ${deduped} duplicates ignored.`;
      run.finishedAt = new Date();
      await run.save();
      return { created, deduped, run };
    } catch (error) {
      run.status = "failed";
      run.error = error instanceof Error ? error.message : "Unknown discovery error";
      run.summary = "Job discovery failed.";
      run.finishedAt = new Date();
      await run.save();
      throw error;
    }
  }

  async runForAllProfiles(trigger = "schedule") {
    const profiles = await UserProfile.find();
    if (profiles.length === 0) {
      return this.run(defaultDiscoverySettings(), `${trigger}:default-settings`);
    }

    let created = 0;
    let deduped = 0;
    const runs = [];

    for (const profile of profiles) {
      const result = await this.run(normalizeSourceSettings(profile.sourceSettings), `${trigger}:profile:${profile.user}`);
      created += result.created;
      deduped += result.deduped;
      runs.push(result.run);
    }

    return { created, deduped, runs };
  }

  private async upsertNormalizedJob(job: NormalizedJob) {
    const existing = await Job.findOne({
      $or: [
        { sourceUrl: job.sourceUrl },
        {
          company: new RegExp(`^${escapeRegExp(job.company)}$`, "i"),
          title: new RegExp(`^${escapeRegExp(job.title)}$`, "i"),
          location: new RegExp(`^${escapeRegExp(job.location)}$`, "i")
        }
      ]
    });

    if (existing) return false;

    await Job.create(job);
    return true;
  }
}

function normalizeSourceSettings(settings: SourceSettings): SourceSettings {
  return {
    sources:
      settings.sources instanceof Map
        ? Object.fromEntries(settings.sources.entries())
        : Object.fromEntries(Object.entries(settings.sources ?? {})),
    roleKeywords: settings.roleKeywords ?? [],
    locations: settings.locations ?? [],
    remotePreference: settings.remotePreference ?? "any",
    minimumMatchScore: settings.minimumMatchScore ?? 0
  };
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
