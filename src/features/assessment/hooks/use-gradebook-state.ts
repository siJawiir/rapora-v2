"use client";

import { useMemo, useState } from "react";
import { syncGradeTemplatesToAssignmentAction } from "@/features/assessment/actions/assessment-blueprint.actions";
import {
  deleteAssessmentAction,
  saveAssessmentScoresAction,
} from "@/features/assessment/actions/assessment.actions";
import type {
  GradebookAssessmentCol,
  GradebookPayload,
  GradebookScoreCell,
} from "@/features/assessment/types/assessment.types";
import { countChangedCells } from "@/features/assessment/utils/assessment-ux-helpers";
import {
  buildInitialDraft,
  flattenDirtyDraftEntries,
  mergeBulkUpdates,
  mergePersistedDraft,
  setCellInDraft,
  type DraftGrid,
} from "@/features/assessment/utils/gradebook-draft-helpers";
import { useAppAction } from "@/hooks/use-app-action";
import { useFormDraftStore } from "@/stores/form-draft-store";

export interface UseGradebookStateReturn {
  draft: DraftGrid;
  changedCount: number;
  isSaving: boolean;
  isDeleting: boolean;
  isSyncing: boolean;
  deleteTarget: GradebookAssessmentCol | null;
  setDeleteTarget: (col: GradebookAssessmentCol | null) => void;
  updateCell: (
    studentId: string,
    assessmentId: string,
    next: GradebookScoreCell
  ) => void;
  applyBulkScores: (
    assessmentId: string,
    updates: Partial<Record<string, GradebookScoreCell>>
  ) => void;
  handleSaveScores: () => void;
  handleResetDraft: () => void;
  handleConfirmDelete: () => void;
  handleSyncTemplates: () => void;
}

export function useGradebookState(
  payload: GradebookPayload | null,
  termId: string
): UseGradebookStateReturn {
  const saveDraft = useFormDraftStore((s) => s.saveDraft);
  const clearDraft = useFormDraftStore((s) => s.clearDraft);
  const draftKey = payload ? `${payload.assignment.id}:${termId}` : "";

  const [draft, setDraft] = useState<DraftGrid>(() => {
    const base = buildInitialDraft(payload);
    if (!draftKey) return base;
    return mergePersistedDraft(
      base,
      useFormDraftStore.getState().assessmentDrafts[draftKey]?.data
    ).draft;
  });
  const [deleteTarget, setDeleteTarget] =
    useState<GradebookAssessmentCol | null>(null);

  const changedCount = useMemo(
    () =>
      payload
        ? countChangedCells(payload.students, payload.assessments, draft)
        : 0,
    [payload, draft]
  );

  const saveScores = useAppAction({
    action: saveAssessmentScoresAction,
    refreshRouter: true,
    successMessage: "Nilai berhasil disimpan.",
    onSuccess: () => {
      if (draftKey) clearDraft("assessmentDrafts", draftKey);
    },
  });

  const deleteAssessment = useAppAction({
    action: deleteAssessmentAction,
    refreshRouter: true,
    successMessage: () =>
      deleteTarget
        ? `Penilaian "${deleteTarget.title}" dihapus.`
        : "Penilaian dihapus.",
    onSuccess: () => {
      setDeleteTarget(null);
    },
  });

  const syncTemplates = useAppAction({
    action: syncGradeTemplatesToAssignmentAction,
    refreshRouter: true,
    successMessage: (data) => {
      const count = data?.syncedCount ?? 0;
      return count > 0
        ? `${count} tugas standar tingkat ditarik ke rombel.`
        : "Semua tugas standar sudah tersedia.";
    },
  });

  function updateGrid(next: DraftGrid): void {
    setDraft(next);
    if (draftKey) saveDraft("assessmentDrafts", draftKey, next);
  }

  return {
    draft,
    changedCount,
    isSaving: saveScores.isPending,
    isDeleting: deleteAssessment.isPending,
    isSyncing: syncTemplates.isPending,
    deleteTarget,
    setDeleteTarget,
    updateCell: (studentId, assessmentId, next): void => {
      updateGrid(setCellInDraft(draft, studentId, assessmentId, next));
    },
    applyBulkScores: (assessmentId, updates): void => {
      updateGrid(mergeBulkUpdates(draft, assessmentId, updates));
    },
    handleSaveScores: (): void => {
      if (!payload) return;
      const entries = flattenDirtyDraftEntries(
        payload.students,
        payload.assessments,
        draft
      );
      if (entries.length === 0) return;
      saveScores.mutate({
        teachingAssignmentId: payload.assignment.id,
        termId,
        entries,
      });
    },
    handleResetDraft: (): void => {
      if (draftKey) clearDraft("assessmentDrafts", draftKey);
      setDraft(buildInitialDraft(payload));
    },
    handleConfirmDelete: (): void => {
      if (!payload || !deleteTarget) return;
      deleteAssessment.mutate({
        id: deleteTarget.id,
        teachingAssignmentId: payload.assignment.id,
      });
    },
    handleSyncTemplates: (): void => {
      if (!payload) return;
      syncTemplates.mutate({
        teachingAssignmentId: payload.assignment.id,
        termId,
      });
    },
  };
}
