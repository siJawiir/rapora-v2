import { describe, expect, it } from "vitest";
import {
  buildStudentLiveGrade,
  parsePolicyComponents,
  resolveGradingPolicyConfig,
  type RawGradingPolicyRecord,
} from "./policy-resolver";

const SAMPLE_POLICIES: RawGradingPolicyRecord[] = [
  {
    curriculumType: "KURIKULUM_NASIONAL",
    scaleType: "NUMERIC_100",
    components: [
      { key: "SLM", label: "Sumatif Lingkup Materi", weight: 60 },
      { key: "SAS", label: "Sumatif Akhir Semester", weight: 40 },
    ],
    aggregation: "WEIGHTED_AVERAGE",
    remedialRule: "CAP_AT_KKTP",
    defaultKktp: 75,
    roundingDecimals: 0,
    predicateRanges: [
      { min: 90, code: "A", label: "Sangat Baik" },
      { min: 80, code: "B", label: "Baik" },
      { min: 70, code: "C", label: "Cukup" },
      { min: 0, code: "D", label: "Perlu Bimbingan" },
    ],
  },
  {
    curriculumType: "KURIKULUM_NASIONAL",
    scaleType: "QUALITATIVE",
    components: [{ key: "OBS", label: "Observasi", weight: 100 }],
    aggregation: "AVERAGE",
    remedialRule: "MAX",
    defaultKktp: null,
    roundingDecimals: 0,
    predicateRanges: null,
  },
  {
    curriculumType: "KURIKULUM_2013",
    scaleType: "K13_DUAL",
    components: [
      { key: "PH", label: "PH", weight: 100, domain: "KI3_KNOWLEDGE" },
      { key: "PRAKTIK", label: "Praktik", weight: 100, domain: "KI4_SKILL" },
    ],
    aggregation: "WEIGHTED_AVERAGE",
    remedialRule: "CAP_AT_KKTP",
    defaultKktp: 75,
    roundingDecimals: 0,
    predicateRanges: null,
  },
];

describe("Policy resolver & live grade helper", () => {
  it("memilih kebijakan PAUD, K-13, dan Kurikulum Nasional sesuai konteks mapel & jenjang", () => {
    const km = resolveGradingPolicyConfig({
      schoolPolicies: SAMPLE_POLICIES,
      curriculumType: "KURIKULUM_NASIONAL",
      subjectKind: "SUBJECT",
      schoolLevel: "SD",
    });
    expect(km.scaleType).toBe("NUMERIC_100");
    expect(km.components).toHaveLength(2);

    const paud = resolveGradingPolicyConfig({
      schoolPolicies: SAMPLE_POLICIES,
      curriculumType: "KURIKULUM_NASIONAL",
      subjectKind: "PAUD_ELEMENT",
      schoolLevel: "PAUD_TK",
    });
    expect(paud.scaleType).toBe("QUALITATIVE");

    const k13 = resolveGradingPolicyConfig({
      schoolPolicies: SAMPLE_POLICIES,
      curriculumType: "KURIKULUM_2013",
      subjectKind: "SUBJECT",
      schoolLevel: "SMP",
    });
    expect(k13.scaleType).toBe("K13_DUAL");
  });

  it("mem-parse komponen policy secara aman dan mengabaikan item rusak", () => {
    const parsed = parsePolicyComponents([
      { key: "SLM", label: "Sumatif", weight: 60 },
      { bad: true },
      "invalid",
    ]);
    expect(parsed).toEqual([
      { key: "SLM", label: "Sumatif", weight: 60, domain: undefined },
    ]);
  });

  it("menghitung nilai akhir live beserta aturan remedial CAP_AT_KKTP", () => {
    const policy = resolveGradingPolicyConfig({
      schoolPolicies: SAMPLE_POLICIES,
      curriculumType: "KURIKULUM_NASIONAL",
      subjectKind: "SUBJECT",
      schoolLevel: "SD",
    });

    const result = buildStudentLiveGrade({
      studentCallName: "Bima",
      policy,
      objectives: [
        {
          id: "tp-1",
          code: "TP.1",
          description: "Memahami pecahan senilai",
          kktp: 75,
          domain: "GENERAL",
        },
        {
          id: "tp-2",
          code: "TP.2",
          description: "Operasi hitung pecahan",
          kktp: 75,
          domain: "GENERAL",
        },
      ],
      assessments: [
        {
          id: "a-1",
          title: "UH 1",
          purpose: "SUMMATIVE",
          domain: "GENERAL",
          componentKey: "SLM",
          technique: "WRITTEN_TEST",
          date: "2026-09-01",
          maxScore: 100,
          weight: 1,
          objectiveIds: ["tp-1"],
          objectiveCodes: ["TP.1"],
        },
        {
          id: "a-2",
          title: "UH 2",
          purpose: "SUMMATIVE",
          domain: "GENERAL",
          componentKey: "SLM",
          technique: "WRITTEN_TEST",
          date: "2026-10-01",
          maxScore: 100,
          weight: 1,
          objectiveIds: ["tp-2"],
          objectiveCodes: ["TP.2"],
        },
        {
          id: "a-3",
          title: "SAS",
          purpose: "SUMMATIVE",
          domain: "GENERAL",
          componentKey: "SAS",
          technique: "WRITTEN_TEST",
          date: "2026-12-01",
          maxScore: 100,
          weight: 1,
          objectiveIds: ["tp-1", "tp-2"],
          objectiveCodes: ["TP.1", "TP.2"],
        },
      ],
      cellValues: {
        "a-1": { score: 90, qualitative: null, remedialScore: null, isExcused: false },
        "a-2": { score: 65, qualitative: null, remedialScore: 85, isExcused: false },
        "a-3": { score: 80, qualitative: null, remedialScore: null, isExcused: false },
      },
    });

    // SLM = (90 + cap(85,75)=75)/2 = 82.5; final = 0.6*82.5 + 0.4*80 = 81.5 -> rounded 82
    expect(result.mode).toBe("NUMERIC_100");
    expect(result.general?.finalScore).toBe(82);
    expect(result.general?.predicate).toBe("B");
  });
});
