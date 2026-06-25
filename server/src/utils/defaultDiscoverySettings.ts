import { env } from "../config/env.js";
import type { SourceSettings } from "../types/jobSource.js";

export function defaultDiscoverySettings(): SourceSettings {
  return {
    sources: {
      MockJobSourceAdapter: false,
      ArbetsformedlingenJobTechAdapter: true,
      EuresAdapter: false,
      CompanyCareerPageAdapter: false,
      LicensedProviderAdapter: false
    },
    roleKeywords: env.defaultRoleKeywords,
    locations: env.defaultLocations,
    remotePreference: env.defaultRemotePreference as SourceSettings["remotePreference"],
    minimumMatchScore: env.defaultMinimumMatchScore
  };
}
