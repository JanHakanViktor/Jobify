import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { JobDiscoveryAgent } from "./agents/JobDiscoveryAgent.js";
import { env } from "./config/env.js";
import { User } from "./models/User.js";
import { UserProfile } from "./models/UserProfile.js";

await mongoose.connect(env.mongoUri);

const email = "demo@jobipply.local";
const user =
  (await User.findOne({ email })) ??
  (await User.create({
    email,
    name: "Demo User",
    passwordHash: await bcrypt.hash("password123", 12)
  }));

await UserProfile.findOneAndUpdate(
  { user: user._id },
  {
    user: user._id,
    resumeText: "Frontend/full-stack engineer with React, TypeScript, Node.js, and product UI experience.",
    skills: ["React", "TypeScript", "Node.js", "Express", "MongoDB", "Tailwind", "Accessibility"],
    experienceSummary: "I build maintainable product interfaces and TypeScript services.",
    preferredRoles: ["Frontend Engineer", "Full-Stack Developer", "React Engineer"],
    preferredLocations: ["Stockholm", "Remote", "Sweden"],
    remotePreference: "hybrid",
    salaryExpectations: "SEK 55,000+ monthly",
    workAuthorization: "Authorized to work in Sweden",
    forbiddenClaims: ["Kubernetes expert", "PhD"]
  },
  { upsert: true, new: true, setDefaultsOnInsert: true }
);

await new JobDiscoveryAgent().run(undefined, "seed");
console.log("Seed complete. Login with demo@jobipply.local / password123");
await mongoose.disconnect();
