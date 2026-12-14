import { describe, expect, it } from "vitest";
import {
  resolveDefaultGradingPolicyId,
  type PolicyOptionLite,
} from "./grade-subject-sync.service";

const SAMPLE_POLICIES: readonly PolicyOptionLite[] = [
  {
    id: "pol-km",
    curriculumType: "KURIKULUM_NASIONAL",
    scaleType: "NUMERIC_100",
    defaultKktp: 75,
  },
  {
    id: "pol-k13",
    curriculumType: "KURIKULUM_2013",
    scaleType: "K13_DUAL",
    defaultKktp: 75,
  },
  {
    id: "pol-paud",
    curriculumType: "KURIKULUM_NASIONAL",
    scaleType: "QUALITATIVE",
    defaultKktp: null,
  },
];

describe("resolveDefaultGradingPolicyId", () => {
  it("memilih kebijakan kualitatif untuk jenjang PAUD/TK atau elemen PAUD", () => {
    expect(
      resolveDefaultGradingPolicyId({
        policies: SAMPLE_POLICIES,
        curriculumType: "KURIKULUM_NASIONAL",
        subjectKind: "PAUD_ELEMENT",
        schoolLevel: "PAUD_TK",
      })?.id
    ).toBe("pol-paud");

    expect(
      resolveDefaultGradingPolicyId({
        policies: SAMPLE_POLICIES,
        curriculumType: "KURIKULUM_NASIONAL",
        subjectKind: "SUBJECT",
        schoolLevel: "RA",
      })?.id
    ).toBe("pol-paud");
  });

  it("memilih kebijakan dual KI-3/KI-4 untuk Kurikulum 2013 pada jenjang non-PAUD", () => {
    expect(
      resolveDefaultGradingPolicyId({
        policies: SAMPLE_POLICIES,
        curriculumType: "KURIKULUM_2013",
        subjectKind: "SUBJECT",
        schoolLevel: "SD",
      })?.id
    ).toBe("pol-k13");
  });

  it("memilih kebijakan numerik Kurikulum Nasional secara default untuk SD/SMP/SMA", () => {
    expect(
      resolveDefaultGradingPolicyId({
        policies: SAMPLE_POLICIES,
        curriculumType: "KURIKULUM_NASIONAL",
        subjectKind: "SUBJECT",
        schoolLevel: "SMP",
      })?.id
    ).toBe("pol-km");
  });
});
