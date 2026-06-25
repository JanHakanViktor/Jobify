import { Queue, Worker } from "bullmq";
import { env } from "../config/env.js";
import { JobDiscoveryAgent } from "../agents/JobDiscoveryAgent.js";

let timer: NodeJS.Timeout | undefined;

export function startJobDiscoveryScheduler() {
  const agent = new JobDiscoveryAgent();
  const run = () => agent.runForAllProfiles("daily-schedule").catch((error) => console.error(error));

  if (env.jobDiscoveryRunOnStart) {
    run();
  }

  const scheduleNextRun = () => {
    const delay = millisecondsUntilDailyTime(env.jobDiscoveryDailyTime);
    timer = setTimeout(async () => {
      await run();
      scheduleNextRun();
    }, delay);
  };

  scheduleNextRun();
  console.log(`JobDiscoveryAgent scheduled daily at ${env.jobDiscoveryDailyTime} server local time.`);
}

export function stopJobDiscoveryScheduler() {
  if (timer) clearTimeout(timer);
}

export function createRedisReadyJobDiscoveryWorker() {
  if (!env.enableRedisWorker) return undefined;

  const connection = { url: env.redisUrl, maxRetriesPerRequest: null };
  const queue = new Queue("job-discovery", { connection });

  const worker = new Worker(
    "job-discovery",
    async () => {
      const agent = new JobDiscoveryAgent();
      await agent.runForAllProfiles("bullmq");
    },
    { connection }
  );

  return { queue, worker };
}

function millisecondsUntilDailyTime(time: string) {
  const [hourText, minuteText] = time.split(":");
  const hour = Number(hourText);
  const minute = Number(minuteText);

  if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    throw new Error(`Invalid JOB_DISCOVERY_DAILY_TIME "${time}". Use HH:mm, for example 08:00.`);
  }

  const now = new Date();
  const next = new Date(now);
  next.setHours(hour, minute, 0, 0);

  if (next <= now) {
    next.setDate(next.getDate() + 1);
  }

  return next.getTime() - now.getTime();
}
