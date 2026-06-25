import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT ?? 4000),
  mongoUri: process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/jobipply",
  jwtSecret: process.env.JWT_SECRET ?? "dev-secret-change-me",
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  jobDiscoveryIntervalMinutes: Number(process.env.JOB_DISCOVERY_INTERVAL_MINUTES ?? 30),
  jobDiscoveryDailyTime: process.env.JOB_DISCOVERY_DAILY_TIME ?? "08:00",
  jobDiscoveryRunOnStart: process.env.JOB_DISCOVERY_RUN_ON_START !== "false",
  enableRedisWorker: process.env.ENABLE_REDIS_WORKER === "true",
  redisUrl: process.env.REDIS_URL ?? "redis://127.0.0.1:6379",
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
  googleRedirectUri:
    process.env.GOOGLE_REDIRECT_URI ?? `http://localhost:${Number(process.env.PORT ?? 4000)}/api/integrations/gmail/callback`,
  gmailScanIntervalMinutes: Number(process.env.GMAIL_SCAN_INTERVAL_MINUTES ?? 60),
  gmailScanRunOnStart: process.env.GMAIL_SCAN_RUN_ON_START === "true",
  defaultRoleKeywords: (process.env.DEFAULT_ROLE_KEYWORDS ?? "frontend,react,typescript,full-stack,node")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
  defaultLocations: (process.env.DEFAULT_LOCATIONS ?? "Stockholm,Remote,Sweden")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean),
  defaultRemotePreference: process.env.DEFAULT_REMOTE_PREFERENCE ?? "hybrid",
  defaultMinimumMatchScore: Number(process.env.DEFAULT_MINIMUM_MATCH_SCORE ?? 50)
};
