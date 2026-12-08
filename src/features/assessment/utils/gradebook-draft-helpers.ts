import type {
  GradebookAssessmentCol,
  GradebookPayload,
  GradebookScoreCell,
  GradebookStudentRow,
} from "@/features/assessment/types/assessment.types";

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
