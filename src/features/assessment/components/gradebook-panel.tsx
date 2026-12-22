"use client";

import { ClipboardList } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { StickySaveBar } from "@/components/shared/sticky-save-bar";
import { Scrollable } from "@/components/ui/scrollable";
import { AssessmentAssignmentSidebar } from "@/features/assessment/components/assessment-assignment-sidebar";
import { GradebookContent } from "@/features/assessment/components/gradebook-content";
import { GradebookDialogs } from "@/features/assessment/components/gradebook-dialogs";
import { GradebookHeader } from "@/features/assessment/components/gradebook-header";
import { useGradebookState } from "@/features/assessment/hooks/use-gradebook-state";
import type {
  AssessmentAssignmentOption,
  GradebookAssessmentCol,
  GradebookPayload,
  GradebookViewMode,
} from "@/features/assessment/types/assessment.types";
import {
  STICKY_SIDEBAR_CLASS,
  STICKY_SIDEBAR_SCROLL_CLASS,
  type AssessmentPresetKey,
} from "@/features/assessment/utils/assessment-ux-helpers";
import { cn } from "@/lib/utils";
import { useUiPreferencesStore } from "@/stores/ui-preferences-store";

interface GradebookPanelProps {
  assignments: AssessmentAssignmentOption[];
  payload: GradebookPayload | null;
  termId: string;
  hasExplicitSelection: boolean;
  canWrite: boolean;
  onSelectAssignment: (assignmentId: string) => void;
}

export function GradebookPanel({
  assignments,
  payload,
  termId,
  hasExplicitSelection,
  canWrite,
  onSelectAssignment,
}: GradebookPanelProps): React.JSX.Element {
  const storedViewMode = useUiPreferencesStore((s) => s.assessmentViewMode);
  const setStoredViewMode = useUiPreferencesStore((s) => s.setAssessmentViewMode);
  const state = useGradebookState(payload, termId);

  const [mobileShowDetail, setMobileShowDetail] = useState(hasExplicitSelection);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>(
    () => payload?.assessments.at(0)?.id ?? ""
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [initialPreset, setInitialPreset] = useState<AssessmentPresetKey | null>(null);
  const [editing, setEditing] = useState<GradebookAssessmentCol | null>(null);
  const [pendingSwitchId, setPendingSwitchId] = useState<string | null>(null);

  if (!payload) {
    return (
      <EmptyState
        icon={<ClipboardList className="size-6" />}
        title="Belum ada penugasan mengajar aktif"
        description="Tetapkan guru & mata pelajaran pada menu Rombel & Penugasan untuk mulai mengisi penilaian."
      />
    );
  }

  const viewMode: GradebookViewMode =
    !payload.isEarlyChildhood && storedViewMode === "photos" ? "focused" : storedViewMode;
  const effectiveKktp = payload.kkmOverride ?? payload.policy.defaultKktp ?? 75;
  const isQualitative = payload.policy.scaleType === "QUALITATIVE";
  const activeAssessment =
    payload.assessments.find((a) => a.id === selectedAssessmentId) ?? payload.assessments.at(0) ?? null;

  function openCreateDialog(preset: AssessmentPresetKey | null = null): void {
    setEditing(null);
    setInitialPreset(preset);
    setDialogOpen(true);
  }

  function handleSelectAssignment(id: string): void {
    if (id === payload?.assignment.id) { setMobileShowDetail(true); return; }
    if (canWrite && state.changedCount > 0) { setPendingSwitchId(id); return; }
    setMobileShowDetail(true);
    onSelectAssignment(id);
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[272px_minmax(0,1fr)]">
      <div className={cn(STICKY_SIDEBAR_CLASS, mobileShowDetail ? "hidden lg:block" : "block")}>
        <Scrollable className={STICKY_SIDEBAR_SCROLL_CLASS}>
          <AssessmentAssignmentSidebar assignments={assignments} activeId={payload.assignment.id} onSelect={handleSelectAssignment} />
        </Scrollable>
      </div>

      <div className={cn("min-w-0 space-y-3", mobileShowDetail ? "block" : "hidden lg:block")}>
        <GradebookHeader
          assignment={payload.assignment}
          effectiveKktp={isQualitative ? null : effectiveKktp}
          canWrite={canWrite}
          hasAssessments={payload.assessments.length > 0}
          hasStudents={payload.students.length > 0}
          isEarlyChildhood={payload.isEarlyChildhood}
          photoCount={payload.documentationPhotos.length}
          pendingTemplateCount={payload.pendingTemplateCount}
          isSyncingTemplates={state.isSaving || state.isDeleting || state.isSyncing}
          viewMode={viewMode}
          onViewModeChange={setStoredViewMode}
          onSyncTemplates={state.handleSyncTemplates}
          onCreateAssessment={() => { openCreateDialog(null); }}
          onBackToList={() => { setMobileShowDetail(false); }}
        />

        <GradebookContent
          payload={payload}
          termId={termId}
          viewMode={viewMode}
          activeAssessment={activeAssessment}
          effectiveKktp={effectiveKktp}
          draft={state.draft}
          canWrite={canWrite}
          onQuickCreate={(preset) => { openCreateDialog(preset); }}
          onSelectAssessment={setSelectedAssessmentId}
          onEditAssessment={(col) => { setEditing(col); setInitialPreset(null); setDialogOpen(true); }}
          onDeleteAssessment={state.setDeleteTarget}
          onCellChange={state.updateCell}
          onBulkApplyScores={state.applyBulkScores}
        />

        <StickySaveBar dirtyCount={canWrite && viewMode !== "photos" ? state.changedCount : 0} label={`${state.changedCount} nilai berubah`} isSaving={state.isSaving} saveLabel="Simpan Nilai" onSave={state.handleSaveScores} onReset={state.handleResetDraft} />
      </div>

      <GradebookDialogs dialogOpen={dialogOpen} onDialogOpenChange={setDialogOpen} teachingAssignmentId={payload.assignment.id} termId={termId} isK13={payload.curriculumType === "KURIKULUM_2013"} components={payload.policy.components} objectives={payload.objectives} parallelAssignments={payload.parallelAssignments} editing={editing} initialPreset={initialPreset} deleteTarget={state.deleteTarget} onClearDeleteTarget={() => { state.setDeleteTarget(null); }} isDeleting={state.isDeleting} onConfirmDelete={state.handleConfirmDelete} />

      <ConfirmDialog
        open={pendingSwitchId !== null}
        onOpenChange={(open) => { if (!open) setPendingSwitchId(null); }}
        title="Pindah Mapel Tanpa Menyimpan?"
        description={`Ada ${state.changedCount} nilai belum disimpan. Jika pindah sekarang, perubahan tetap tersimpan di draf lokal dan dapat dilanjutkan nanti.`}
        confirmLabel="Tetap Pindah"
        onConfirm={() => {
          if (!pendingSwitchId) return;
          const nextId = pendingSwitchId;
          setPendingSwitchId(null);
          setMobileShowDetail(true);
          onSelectAssignment(nextId);
        }}
      />
    </div>
  );
}
