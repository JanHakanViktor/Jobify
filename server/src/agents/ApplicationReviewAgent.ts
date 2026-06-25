import { ApplicationReview } from "../models/ApplicationReview.js";
import type { HydratedDocument } from "mongoose";
import type { IApplication } from "../models/Application.js";
import type { IJob } from "../models/Job.js";
import type { IUserProfile } from "../models/UserProfile.js";

export class ApplicationReviewAgent {
  async createReview(
    application: HydratedDocument<IApplication>,
    job: HydratedDocument<IJob>,
    profile: HydratedDocument<IUserProfile>
  ) {
    return ApplicationReview.create({
      user: application.user,
      application: application._id,
      jobSnapshot: job.toObject(),
      profileSnapshot: {
        skills: profile.skills,
        experienceSummary: profile.experienceSummary,
        workAuthorization: profile.workAuthorization,
        salaryExpectations: profile.salaryExpectations,
        forbiddenClaims: profile.forbiddenClaims
      },
      coverLetter: application.editedCoverLetter || application.generatedCoverLetter,
      status: "pending",
      safetyChecklist: {
        userEditedAllowed: true,
        noAutoSubmit: true,
        noUnverifiedClaims: true
      }
    });
  }
}
