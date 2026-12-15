import { describe, expect, it } from "vitest";
import {
  buildDefaultTracksForLevel,
  buildDeterministicConsistencyReport,
  calculateAgeOnJulyFirst,
  evaluateAgeEligibility,
  generateRegistrationNumber,
  rankTrackApplicants,
} from "@/features/admissions/utils/admission-helpers";

describe("admission-helpers", () => {
  it("calculates exact age on July 1st", () => {
    const age = calculateAgeOnJulyFirst(new Date(Date.UTC(2021, 5, 15)), 2027);
    expect(age.years).toBe(6);
    expect(age.months).toBe(0);
    expect(age.label).toBe("6 thn 0 bln");
  });

  it("evaluates age eligibility for TK and SD", () => {
    const tkOk = evaluateAgeEligibility("PAUD_TK", new Date(Date.UTC(2022, 2, 10)), 2027);
    expect(tkOk.eligible).toBe(true);

    const sdTooYoung = evaluateAgeEligibility("SD", new Date(Date.UTC(2021, 9, 10)), 2027);
    expect(sdTooYoung.eligible).toBe(false);
  });

  it("builds default tracks matching TK vs SMP regulations", () => {
    const tkTracks = buildDefaultTracksForLevel("PAUD_TK", 40);
    expect(tkTracks).toHaveLength(2);
    expect(tkTracks.reduce((sum, t) => sum + t.quotaCount, 0)).toBe(40);

    const smpTracks = buildDefaultTracksForLevel("SMP", 100);
    expect(smpTracks).toHaveLength(4);
    expect(smpTracks.reduce((sum, t) => sum + t.quotaCount, 0)).toBe(100);
  });

  it("ranks domicile applicants by closest distance then oldest age", () => {
    const ranked = rankTrackApplicants("DOMICILE", 1, [
      { id: "far", distanceMeters: 900, birthDateMs: 100, achievementScore: null, submittedAtMs: 1 },
      { id: "near-younger", distanceMeters: 250, birthDateMs: 200, achievementScore: null, submittedAtMs: 1 },
      { id: "near-older", distanceMeters: 250, birthDateMs: 100, achievementScore: null, submittedAtMs: 2 },
    ]);

    expect(ranked[0]?.id).toBe("near-older");
    expect(ranked[0]?.accepted).toBe(true);
    expect(ranked[1]?.accepted).toBe(false);
  });

  it("flags missing required docs and duplicate risk deterministically", () => {
    const report = buildDeterministicConsistencyReport({
      level: "PAUD_TK",
      birthDate: new Date(Date.UTC(2022, 4, 1)),
      referenceYear: 2027,
      requiredDocTypes: ["KK", "AKTA_LAHIR"],
      uploadedDocuments: [{ type: "KK", status: "PENDING" }],
      duplicateMatchesCount: 1,
      guardianPhone: "081234567890",
    });

    expect(report.overallRisk).toBe("HIGH");
    expect(report.duplicateCount).toBe(1);
    expect(report.issues.length).toBeGreaterThanOrEqual(2);
  });

  it("formats registration numbers cleanly", () => {
    expect(generateRegistrationNumber(2027, "ab12cdef")).toBe("SPMB-2027-AB12CD");
  });
});
