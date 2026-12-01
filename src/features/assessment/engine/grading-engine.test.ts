import { describe, expect, it } from "vitest";
import {
  calculateStudentSubjectGrade,
  type GradingPolicyConfig,
} from "./grading-engine";

const KURIKULUM_NASIONAL_POLICY: GradingPolicyConfig = {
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
};

const K13_POLICY: GradingPolicyConfig = {
  curriculumType: "KURIKULUM_2013",
  scaleType: "K13_DUAL",
  components: [
    { key: "PH", label: "Penilaian Harian", weight: 50, domain: "KI3_KNOWLEDGE" },
    { key: "PTS", label: "PTS", weight: 25, domain: "KI3_KNOWLEDGE" },
    { key: "PAS", label: "PAS", weight: 25, domain: "KI3_KNOWLEDGE" },
    { key: "PRAKTIK", label: "Praktik", weight: 100, domain: "KI4_SKILL" },
  ],
  aggregation: "WEIGHTED_AVERAGE",
  remedialRule: "CAP_AT_KKTP",
  defaultKktp: 75,
  roundingDecimals: 0,
  predicateRanges: [
    { min: 92, code: "A", label: "Sangat Baik" },
    { min: 83, code: "B", label: "Baik" },
    { min: 75, code: "C", label: "Cukup" },
    { min: 0, code: "D", label: "Kurang" },
  ],
};

describe("Grading Engine - Kurikulum Nasional", () => {
  it("menghitung nilai Kurikulum Nasional sesuai bobot, remedial CAP_AT_KKTP, dan mengabaikan formatif", () => {
    const result = calculateStudentSubjectGrade({
      studentCallName: "Ananda Bima",
      policy: KURIKULUM_NASIONAL_POLICY,
      scores: [
        // Asesmen formatif (harus diabaikan dari nilai rapor)
        {
          assessmentId: "f1",
          purpose: "FORMATIVE",
          domain: "GENERAL",
          componentKey: "SLM",
          date: new Date("2026-08-01"),
          maxScore: 100,
          weight: 1,
          score: 20,
          objectives: [],
        },
        {
          assessmentId: "s1",
          purpose: "SUMMATIVE",
          domain: "GENERAL",
          componentKey: "SLM",
          date: new Date("2026-08-15"),
          maxScore: 100,
          weight: 1,
          score: 90,
          objectives: [
            { id: "tp1", code: "MAT.5.1", description: "Menentukan pecahan senilai" },
          ],
        },
        {
          assessmentId: "s2",
          purpose: "SUMMATIVE",
          domain: "GENERAL",
          componentKey: "SLM",
          date: new Date("2026-09-15"),
          maxScore: 100,
          weight: 1,
          score: 68,
          remedialScore: 85, // CAP_AT_KKTP -> dibatasi 75
          objectives: [
            { id: "tp2", code: "MAT.5.2", description: "Menyelesaikan operasi hitung pecahan" },
          ],
        },
        {
          assessmentId: "s3",
          purpose: "SUMMATIVE",
          domain: "GENERAL",
          componentKey: "SLM",
          date: new Date("2026-10-15"),
          maxScore: 100,
          weight: 1,
          score: 85,
          objectives: [
            { id: "tp3", code: "MAT.5.3", description: "Mengubah pecahan ke desimal" },
          ],
        },
        {
          assessmentId: "sas",
          purpose: "SUMMATIVE",
          domain: "GENERAL",
          componentKey: "SAS",
          date: new Date("2026-12-01"),
          maxScore: 100,
          weight: 1,
          score: 80,
          objectives: [],
        },
      ],
    });

    expect(result.mode).toBe("NUMERIC_100");
    // SLM = (90 + 75 + 85)/3 = 83.33; Akhir = 0.6*83.33 + 0.4*80 = 82
    expect(result.general?.finalScore).toBe(82);
    expect(result.general?.predicate).toBe("B");
    expect(result.general?.autoDescription).toContain("Ananda Bima");
    expect(result.general?.autoDescription).toContain("menentukan pecahan senilai");
  });
});

describe("Grading Engine - K-13 & PAUD", () => {
  it("menghitung Kurikulum 2013 KI-3 (Pengetahuan) dan KI-4 (Keterampilan) secara terpisah", () => {
    const result = calculateStudentSubjectGrade({
      studentCallName: "Ananda Siti",
      policy: K13_POLICY,
      scores: [
        {
          assessmentId: "ph1",
          purpose: "SUMMATIVE",
          domain: "KI3_KNOWLEDGE",
          componentKey: "PH",
          date: new Date("2026-08-20"),
          maxScore: 100,
          weight: 1,
          score: 88,
          objectives: [{ id: "kd31", code: "KD 3.1", description: "Memahami teks deskripsi" }],
        },
        {
          assessmentId: "pts",
          purpose: "SUMMATIVE",
          domain: "KI3_KNOWLEDGE",
          componentKey: "PTS",
          date: new Date("2026-10-01"),
          maxScore: 100,
          weight: 1,
          score: 84,
          objectives: [],
        },
        {
          assessmentId: "pas",
          purpose: "SUMMATIVE",
          domain: "KI3_KNOWLEDGE",
          componentKey: "PAS",
          date: new Date("2026-12-01"),
          maxScore: 100,
          weight: 1,
          score: 92,
          objectives: [],
        },
        {
          assessmentId: "pr1",
          purpose: "SUMMATIVE",
          domain: "KI4_SKILL",
          componentKey: "PRAKTIK",
          date: new Date("2026-11-10"),
          maxScore: 100,
          weight: 1,
          score: 94,
          objectives: [{ id: "kd41", code: "KD 4.1", description: "Menyajikan teks deskripsi lisan" }],
        },
      ],
    });

    expect(result.mode).toBe("K13_DUAL");
    // KI-3: 88*0.5 + 84*0.25 + 92*0.25 = 44 + 21 + 23 = 88 -> B
    expect(result.knowledge?.finalScore).toBe(88);
    expect(result.knowledge?.predicate).toBe("B");
    // KI-4: 94 -> A
    expect(result.skill?.finalScore).toBe(94);
    expect(result.skill?.predicate).toBe("A");
  });

  it("mengembalikan mode QUALITATIVE untuk PAUD/RA", () => {
    const result = calculateStudentSubjectGrade({
      studentCallName: "Ananda Rafi",
      policy: {
        ...KURIKULUM_NASIONAL_POLICY,
        scaleType: "QUALITATIVE",
        defaultKktp: null,
      },
      scores: [],
    });
    expect(result.mode).toBe("QUALITATIVE");
    expect(result.general).toBeUndefined();
  });
});
