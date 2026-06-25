import mongoose from "mongoose";
import { app } from "./app.js";
import { env } from "./config/env.js";
import { startGmailScanScheduler } from "./workers/gmailScanScheduler.js";
import { createRedisReadyJobDiscoveryWorker, startJobDiscoveryScheduler } from "./workers/jobDiscoveryScheduler.js";

await mongoose.connect(env.mongoUri);
console.log("Connected to MongoDB.");

createRedisReadyJobDiscoveryWorker();
startJobDiscoveryScheduler();
startGmailScanScheduler();

app.listen(env.port, () => {
  console.log(`Jobipply API listening on http://localhost:${env.port}`);
});
