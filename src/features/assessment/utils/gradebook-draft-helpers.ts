import type {
  GradebookAssessmentCol,
  GradebookPayload,
  GradebookScoreCell,
  GradebookStudentRow,
} from "@/features/assessment/types/assessment.types";
import { EMPTY_SCORE_CELL } from "@/features/assessment/utils/assessment-ux-helpers";

export type DraftGrid = Partial<
  Record<string, Partial<Record<string, GradebookScoreCell>>>
>;

export interface FlattenedScoreEntry {
  assessmentId: string;
  studentId: string;
  enrollmentId: string;
  score: number | null;
  qualitative: string | null;
  remedialScore: number | null;
  isExcused: boolean;
}

export function buildInitialDraft(payload: GradebookPayload | null): DraftGrid {
  if (!payload) return {};
  const map: DraftGrid = {};
  for (const st of payload.students) {
    map[st.studentId] = { ...st.scoresByAssessment };
  }
  return map;
}

export function mergePersistedDraft(
  base: DraftGrid,
  persisted: unknown
): { draft: DraftGrid; restored: boolean } {
  if (!persisted || typeof persisted !== "object" || Array.isArray(persisted)) {
    return { draft: base, restored: false };
  }
  const savedGrid = persisted as DraftGrid;
  const studentEntries = Object.entries(savedGrid);
  if (studentEntries.length === 0) return { draft: base, restored: false };
  const merged: DraftGrid = { ...base };
  for (const [studentId, cols] of studentEntries) {
    if (!cols || typeof cols !== "object") continue;
    merged[studentId] = { ...(merged[studentId] ?? {}), ...cols };
  }
  return { draft: merged, restored: true };
}

function cellsEqual(
  a: GradebookScoreCell | undefined,
  b: GradebookScoreCell | undefined
): boolean {
  const left = a ?? EMPTY_SCORE_CELL;
  const right = b ?? EMPTY_SCORE_CELL;
  return (
    left.score === right.score &&
    left.qualitative === right.qualitative &&
    left.remedialScore === right.remedialScore &&
    left.isExcused === right.isExcused
  );
}

export function flattenDraftEntries(
  students: readonly GradebookStudentRow[],
  assessments: readonly GradebookAssessmentCol[],
  draft: DraftGrid
): FlattenedScoreEntry[] {
  const entries: FlattenedScoreEntry[] = [];
  for (const st of students) {
    const row = draft[st.studentId] ?? {};
    for (const a of assessments) {
      const cell = row[a.id];
      if (!cell) continue;
      entries.push({
        assessmentId: a.id,
        studentId: st.studentId,
        enrollmentId: st.enrollmentId,
        score: cell.score,
        qualitative: cell.qualitative,
        remedialScore: cell.remedialScore,
        isExcused: cell.isExcused,
      });
    }
  }
  return entries;
}

export function flattenDirtyDraftEntries(
  students: readonly GradebookStudentRow[],
  assessments: readonly GradebookAssessmentCol[],
  draft: DraftGrid
): FlattenedScoreEntry[] {
  const entries: FlattenedScoreEntry[] = [];
  for (const st of students) {
    const draftRow = draft[st.studentId];
    for (const a of assessments) {
      const initial = st.scoresByAssessment[a.id];
      const next = draftRow?.[a.id];
      if (cellsEqual(initial, next)) continue;
      const effective = next ?? EMPTY_SCORE_CELL;
      entries.push({
        assessmentId: a.id,
        studentId: st.studentId,
        enrollmentId: st.enrollmentId,
        score: effective.score,
        qualitative: effective.qualitative,
        remedialScore: effective.remedialScore,
        isExcused: effective.isExcused,
      });
    }
  }
  return entries;
}

export function setCellInDraft(
  prev: DraftGrid,
  studentId: string,
  assessmentId: string,
  next: GradebookScoreCell
): DraftGrid {
  return {
    ...prev,
    [studentId]: { ...(prev[studentId] ?? {}), [assessmentId]: next },
  };
}

export function mergeBulkUpdates(
  prev: DraftGrid,
  assessmentId: string,
  updatesByStudentId: Partial<Record<string, GradebookScoreCell>>
): DraftGrid {
  const next: DraftGrid = { ...prev };
  for (const [studentId, cell] of Object.entries(updatesByStudentId)) {
    if (!cell) continue;
    next[studentId] = { ...(next[studentId] ?? {}), [assessmentId]: cell };
  }
  return next;
}
