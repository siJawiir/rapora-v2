import type { PolicyComponent } from "@/features/assessment/engine/grading-types";
import type {
  GradebookAssessmentCol,
  GradebookScoreCell,
  GradebookStudentRow,
} from "@/features/assessment/types/assessment.types";

export type AssessmentPresetKey =
  | "SUMMATIVE_TOPIC"
  | "PRACTICE_PROJECT"
  | "MID_FINAL_EXAM"
  | "FORMATIVE_CHECK";

export interface AssessmentPreset {
  key: AssessmentPresetKey;
  label: string;
  shortHint: string;
  purpose: "SUMMATIVE" | "FORMATIVE";
  technique: GradebookAssessmentCol["technique"];
  domainHint: "GENERAL" | "KI3_KNOWLEDGE" | "KI4_SKILL";
  titlePlaceholder: string;
}

export const ASSESSMENT_PRESETS: readonly AssessmentPreset[] = [
  {
    key: "SUMMATIVE_TOPIC",
    label: "Ulangan / Sumatif Materi",
    shortHint: "Masuk rapor · Tes tertulis per bab/TP",
    purpose: "SUMMATIVE",
    technique: "WRITTEN_TEST",
    domainHint: "KI3_KNOWLEDGE",
    titlePlaceholder: "Contoh: Sumatif Bab 1 — Pecahan",
  },
  {
    key: "PRACTICE_PROJECT",
    label: "Tugas / Praktik / Projek",
    shortHint: "Masuk rapor · Unjuk kerja atau produk",
    purpose: "SUMMATIVE",
    technique: "PERFORMANCE",
    domainHint: "KI4_SKILL",
    titlePlaceholder: "Contoh: Praktik Membaca Puisi",
  },
  {
    key: "MID_FINAL_EXAM",
    label: "PTS / SAS / Ujian Akhir",
    shortHint: "Masuk rapor · Ujian tengah/akhir semester",
    purpose: "SUMMATIVE",
    technique: "WRITTEN_TEST",
    domainHint: "KI3_KNOWLEDGE",
    titlePlaceholder: "Contoh: Sumatif Akhir Semester (SAS)",
  },
  {
    key: "FORMATIVE_CHECK",
    label: "Latihan / Cek Formatif",
    shortHint: "Tidak masuk rapor · Pantau pemahaman",
    purpose: "FORMATIVE",
    technique: "OBSERVATION",
    domainHint: "GENERAL",
    titlePlaceholder: "Contoh: Latihan Harian Bab 1",
  },
];

export const TECHNIQUE_LABELS: Record<GradebookAssessmentCol["technique"], string> = {
  WRITTEN_TEST: "Tes Tertulis",
  ORAL: "Tes Lisan",
  OBSERVATION: "Observasi",
  PERFORMANCE: "Praktik / Unjuk Kerja",
  PRODUCT: "Produk",
  PROJECT: "Projek",
  PORTFOLIO: "Portofolio",
};

export const STICKY_SIDEBAR_CLASS = "lg:sticky lg:top-[4.5rem]";
export const STICKY_SIDEBAR_SCROLL_CLASS = "lg:max-h-[calc(100dvh-5.5rem)] lg:pr-1";

export const EMPTY_SCORE_CELL: GradebookScoreCell = {
  score: null,
  qualitative: null,
  remedialScore: null,
  isExcused: false,
};

function getPresetKeywords(presetKey: AssessmentPresetKey): readonly string[] {
  if (presetKey === "MID_FINAL_EXAM") {
    return ["SAS", "PAS", "PTS", "UTS", "UAS", "AKHIR"];
  }
  if (presetKey === "PRACTICE_PROJECT") {
    return ["PRAKTIK", "KETERAMPILAN", "PROJEK", "SLM", "PH"];
  }
  return ["SLM", "PH", "FORMATIF_SUMATIF", "HARIAN", "LINGKUP"];
}

export function resolvePresetComponentKey(
  presetKey: AssessmentPresetKey,
  components: readonly PolicyComponent[]
): string {
  if (presetKey === "FORMATIVE_CHECK" || components.length === 0) return "";

  const keywords = getPresetKeywords(presetKey);

  const matched = components.find((c) => {
    const haystack = `${c.key} ${c.label}`.toUpperCase();
    return keywords.some((kw) => haystack.includes(kw));
  });

  if (matched) return matched.key;
  if (presetKey === "MID_FINAL_EXAM") {
    return components.at(-1)?.key ?? "";
  }
  return components.at(0)?.key ?? "";
}

function extractNumericToken(line: string): string {
  const parts = line.split("\t");
  if (parts.length <= 1) return line.trim();
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const token = (parts.at(i) ?? "").trim();
    if (token !== "") return token;
  }
  return "";
}

export function parsePastedScores(
  rawText: string,
  maxScore: number
): (number | null)[] {
  const lines = rawText.split(/\r?\n/);
  while (lines.length > 0 && (lines.at(-1) ?? "").trim() === "") {
    lines.pop();
  }
  return lines.map((line) => {
    const token = extractNumericToken(line);
    if (!token) return null;
    const normalized = token.replace(",", ".");
    const num = Number(normalized);
    if (!Number.isFinite(num)) return null;
    const clamped = Math.min(Math.max(num, 0), maxScore);
    return Math.round(clamped * 100) / 100;
  });
}

export interface AssessmentStats {
  totalCount: number;
  gradedCount: number;
  excusedCount: number;
  belowKktpCount: number;
  averageScore: number | null;
  completionPercent: number;
}

export function isCellGraded(
  cell: GradebookScoreCell | undefined,
  isQualitative: boolean
): boolean {
  if (!cell) return false;
  if (cell.isExcused) return true;
  if (isQualitative) return Boolean(cell.qualitative);
  return cell.score !== null;
}

export function isCellNeedsRemedial(
  cell: GradebookScoreCell | undefined,
  maxScore: number,
  effectiveKktp: number
): boolean {
  if (!cell || cell.isExcused || cell.score === null || maxScore <= 0) {
    return false;
  }
  const effectiveRaw =
    cell.remedialScore !== null
      ? Math.max(cell.score, cell.remedialScore)
      : cell.score;
  const pct = (effectiveRaw / maxScore) * 100;
  return pct < effectiveKktp;
}

export function computeAssessmentStats(args: {
  students: readonly GradebookStudentRow[];
  draft: Partial<Record<string, Partial<Record<string, GradebookScoreCell>>>>;
  assessmentId: string;
  maxScore: number;
  isQualitative: boolean;
  effectiveKktp: number;
}): AssessmentStats {
  const totalCount = args.students.length;
  let gradedCount = 0;
  let excusedCount = 0;
  let belowKktpCount = 0;
  let scoreSum = 0;
  let numericCount = 0;

  for (const st of args.students) {
    const cell = args.draft[st.studentId]?.[args.assessmentId];
    if (isCellGraded(cell, args.isQualitative)) {
      gradedCount += 1;
    }
    if (cell?.isExcused) {
      excusedCount += 1;
      continue;
    }
    if (!args.isQualitative && cell && cell.score !== null) {
      const effectiveRaw =
        cell.remedialScore !== null
          ? Math.max(cell.score, cell.remedialScore)
          : cell.score;
      scoreSum += effectiveRaw;
      numericCount += 1;
      if (isCellNeedsRemedial(cell, args.maxScore, args.effectiveKktp)) {
        belowKktpCount += 1;
      }
    }
  }

  const averageScore =
    numericCount > 0 ? Math.round((scoreSum / numericCount) * 10) / 10 : null;
  const completionPercent =
    totalCount > 0 ? Math.round((gradedCount / totalCount) * 100) : 0;

  return {
    totalCount,
    gradedCount,
    excusedCount,
    belowKktpCount,
    averageScore,
    completionPercent,
  };
}

function cellsDiffer(
  a: GradebookScoreCell | undefined,
  b: GradebookScoreCell | undefined
): boolean {
  const left = a ?? EMPTY_SCORE_CELL;
  const right = b ?? EMPTY_SCORE_CELL;
  return (
    left.score !== right.score ||
    left.qualitative !== right.qualitative ||
    left.remedialScore !== right.remedialScore ||
    left.isExcused !== right.isExcused
  );
}

export function countChangedCells(
  students: readonly GradebookStudentRow[],
  assessments: readonly GradebookAssessmentCol[],
  draft: Partial<Record<string, Partial<Record<string, GradebookScoreCell>>>>
): number {
  let count = 0;
  for (const st of students) {
    const draftRow = draft[st.studentId];
    for (const col of assessments) {
      if (cellsDiffer(st.scoresByAssessment[col.id], draftRow?.[col.id])) {
        count += 1;
      }
    }
  }
  return count;
}
