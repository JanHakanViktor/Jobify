import { MockLLMProvider } from "../services/MockLLMProvider.js";
import type { IJob } from "../models/Job.js";
import type { IUserProfile } from "../models/UserProfile.js";

export class CoverLetterAgent {
  private llm = new MockLLMProvider();

  generate(job: IJob, profile: IUserProfile) {
    const draft = this.llm.generateCoverLetter(job, profile);
    return profile.forbiddenClaims.reduce((text, claim) => {
      if (!claim.trim()) return text;
      return text.replaceAll(new RegExp(claim, "gi"), "[removed forbidden claim]");
    }, draft);
  }
}
