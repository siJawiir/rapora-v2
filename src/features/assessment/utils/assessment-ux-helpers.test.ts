import { describe, expect, it } from "vitest";
import type { PolicyComponent } from "@/features/assessment/engine/grading-types";
import type {
  GradebookAssessmentCol,
  GradebookStudentRow,
} from "@/features/assessment/types/assessment.types";
import {
  computeAssessmentStats,
  countChangedCells,
  parsePastedScores,
  resolvePresetComponentKey,
} from "@/features/assessment/utils/assessment-ux-helpers";

const SAMPLE_COMPONENTS: PolicyComponent[] = [
  { key: "SLM", label: "Sumatif Lingkup Materi", weight: 60 },
  { key: "SAS", label: "Sumatif Akhir Semester", weight: 40 },
];

const SAMPLE_STUDENTS: GradebookStudentRow[] = [
  {
    enrollmentId: "e-1",
    studentId: "s-1",
    rollNumber: 1,
    fullName: "Ahmad Budi",
    callName: "Ahmad",
    nis: "1001",
    gender: "L",
    scoresByAssessment: {
      "a-1": { score: 85, qualitative: null, remedialScore: null, isExcused: false },
    },
  },
  {
    enrollmentId: "e-2",
    studentId: "s-2",
    rollNumber: 2,
    fullName: "Siti Aminah",
    callName: "Siti",
    nis: "1002",
    gender: "P",
    scoresByAssessment: {
      "a-1": { score: 65, qualitative: null, remedialScore: null, isExcused: false },
    },
  },
  {
    enrollmentId: "e-3",
    studentId: "s-3",
    rollNumber: 3,
    fullName: "Cahya Putra",
    callName: "Cahya",
    nis: "1003",
    gender: "L",
    scoresByAssessment: {},
  },
];

const SAMPLE_ASSESSMENTS: GradebookAssessmentCol[] = [
  {
    id: "a-1",
    title: "Sumatif Bab 1",
    purpose: "SUMMATIVE",
    domain: "GENERAL",
    componentKey: "SLM",
    technique: "WRITTEN_TEST",
    date: "2026-08-15",
    maxScore: 100,
    weight: 1,
    objectiveIds: [],
    objectiveCodes: [],
  },
];

describe("parsePastedScores", () => {
  it("parses Indonesian comma decimals, multi-column Excel rows, and clamps bounds", () => {
    const raw = "85,5\nAhmad\t92\n120\n\n-5\nabsen\n78\n";
    expect(parsePastedScores(raw, 100)).toEqual([85.5, 92, 100, null, 0, null, 78]);
  });

  it("returns empty list for blank input", () => {
    expect(parsePastedScores("  \n  ", 100)).toEqual([]);
  });
});

describe("resolvePresetComponentKey", () => {
  it("maps presets to matching policy components and returns empty for formative", () => {
    expect(resolvePresetComponentKey("SUMMATIVE_TOPIC", SAMPLE_COMPONENTS)).toBe("SLM");
    expect(resolvePresetComponentKey("MID_FINAL_EXAM", SAMPLE_COMPONENTS)).toBe("SAS");
    expect(resolvePresetComponentKey("FORMATIVE_CHECK", SAMPLE_COMPONENTS)).toBe("");
    expect(resolvePresetComponentKey("SUMMATIVE_TOPIC", [])).toBe("");
  });
});

describe("computeAssessmentStats", () => {
  it("calculates numeric stats, remedial counts, and excused students", () => {
    const stats = computeAssessmentStats({
      students: SAMPLE_STUDENTS,
      draft: {
        "s-1": { "a-1": { score: 85, qualitative: null, remedialScore: null, isExcused: false } },
        "s-2": { "a-1": { score: 65, qualitative: null, remedialScore: null, isExcused: false } },
        "s-3": { "a-1": { score: null, qualitative: null, remedialScore: null, isExcused: true } },
      },
      assessmentId: "a-1",
      maxScore: 100,
      isQualitative: false,
      effectiveKktp: 75,
    });

    expect(stats.totalCount).toBe(3);
    expect(stats.gradedCount).toBe(3);
    expect(stats.excusedCount).toBe(1);
    expect(stats.belowKktpCount).toBe(1);
    expect(stats.averageScore).toBe(75);
    expect(stats.completionPercent).toBe(100);
  });

  it("counts qualitative PAUD entries accurately", () => {
    const stats = computeAssessmentStats({
      students: SAMPLE_STUDENTS,
      draft: {
        "s-1": { "a-1": { score: null, qualitative: "BSH", remedialScore: null, isExcused: false } },
      },
      assessmentId: "a-1",
      maxScore: 100,
      isQualitative: true,
      effectiveKktp: 75,
    });

    expect(stats.gradedCount).toBe(1);
    expect(stats.averageScore).toBeNull();
    expect(stats.completionPercent).toBe(33);
  });
});

describe("countChangedCells", () => {
  it("detects unchanged vs modified draft cells", () => {
    const unchangedDraft = {
      "s-1": { "a-1": { score: 85, qualitative: null, remedialScore: null, isExcused: false } },
      "s-2": { "a-1": { score: 65, qualitative: null, remedialScore: null, isExcused: false } },
      "s-3": {},
    };
    expect(countChangedCells(SAMPLE_STUDENTS, SAMPLE_ASSESSMENTS, unchangedDraft)).toBe(0);

    const modifiedDraft = {
      ...unchangedDraft,
      "s-2": { "a-1": { score: 65, qualitative: null, remedialScore: 78, isExcused: false } },
      "s-3": { "a-1": { score: 80, qualitative: null, remedialScore: null, isExcused: false } },
    };
    expect(countChangedCells(SAMPLE_STUDENTS, SAMPLE_ASSESSMENTS, modifiedDraft)).toBe(2);
  });
});
