import type { IJob } from "../models/Job.js";
import type { IUserProfile } from "../models/UserProfile.js";

export class JobScoringAgent {
  score(job: IJob, profile?: IUserProfile | null) {
    if (!profile) return 50;

    let score = 20;
    const haystack = `${job.title} ${job.description} ${job.requirements.join(" ")} ${job.location}`.toLowerCase();
    const skills = profile.skills.map((skill) => skill.toLowerCase()).filter(Boolean);
    const roles = [...profile.preferredRoles, ...profile.sourceSettings.roleKeywords].map((role) => role.toLowerCase());
    const locations = [...profile.preferredLocations, ...profile.sourceSettings.locations].map((location) =>
      location.toLowerCase()
    );

    score += Math.min(30, skills.filter((skill) => haystack.includes(skill)).length * 8);
    score += Math.min(25, roles.filter((role) => haystack.includes(role)).length * 10);
    score += locations.some((location) => job.location.toLowerCase().includes(location)) ? 15 : 0;
    score += profile.remotePreference === "any" || profile.remotePreference === job.remote ? 10 : 0;

    return Math.max(0, Math.min(100, score));
  }
}
