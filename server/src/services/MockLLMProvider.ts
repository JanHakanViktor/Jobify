import type { IJob } from "../models/Job.js";
import type { IUserProfile } from "../models/UserProfile.js";

export class MockLLMProvider {
  generateCoverLetter(job: IJob, profile: IUserProfile) {
    const skills = profile.skills.filter((skill) => {
      const haystack = `${job.description} ${job.requirements.join(" ")}`.toLowerCase();
      return haystack.includes(skill.toLowerCase());
    });
    const matchedSkills = skills.length ? skills.join(", ") : "my stated frontend and full-stack experience";

    const base = profile.coverLetterTemplate
      .replaceAll("{{role}}", job.title)
      .replaceAll("{{company}}", job.company)
      .replaceAll("{{matchedSkills}}", matchedSkills);

    const guardrail = [
      "",
      "Drafting note: this text only uses information from your profile. Please edit before approving. Jobipply will not submit or email this for you."
    ].join("\n");

    return `${base}\n\n${guardrail}`;
  }
}
