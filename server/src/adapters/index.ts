import { ArbetsformedlingenJobTechAdapter } from "./ArbetsformedlingenJobTechAdapter.js";
import { CompanyCareerPageAdapter } from "./CompanyCareerPageAdapter.js";
import { EuresAdapter } from "./EuresAdapter.js";
import { LicensedProviderAdapter } from "./LicensedProviderAdapter.js";
import { MockJobSourceAdapter } from "./MockJobSourceAdapter.js";
import type { JobSourceAdapter } from "../types/jobSource.js";

export function createJobSourceAdapters(): JobSourceAdapter[] {
  return [
    new MockJobSourceAdapter(),
    new ArbetsformedlingenJobTechAdapter(),
    new EuresAdapter(),
    new CompanyCareerPageAdapter(),
    new LicensedProviderAdapter()
  ];
}
