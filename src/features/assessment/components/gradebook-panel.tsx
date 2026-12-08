"use client";

import { ClipboardList } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/feedback/empty-state";
import { Scrollable } from "@/components/ui/scrollable";
import { StickySaveBar } from "@/components/shared/sticky-save-bar";
import {
  deleteAssessmentAction,
  saveAssessmentScoresAction,
} from "@/features/assessment/actions/assessment.actions";
import { AssessmentAssignmentSidebar } from "@/features/assessment/components/assessment-assignment-sidebar";
import { GradebookContent } from "@/features/assessment/components/gradebook-content";
import { GradebookDialogs } from "@/features/assessment/components/gradebook-dialogs";
import { GradebookEmptyState } from "@/features/assessment/components/gradebook-empty-state";
import { GradebookHeader } from "@/features/assessment/components/gradebook-header";
import type {
  AssessmentAssignmentOption,
  GradebookAssessmentCol,
  GradebookPayload,
} from "@/features/assessment/types/assessment.types";
import {
  countChangedCells,
  STICKY_SIDEBAR_CLASS,
  STICKY_SIDEBAR_SCROLL_CLASS,
  type AssessmentPresetKey,
} from "@/features/assessment/utils/assessment-ux-helpers";
import {
  buildInitialDraft,
  flattenDraftEntries,
  mergeBulkUpdates,
  setCellInDraft,
  type DraftGrid,
} from "@/features/assessment/utils/gradebook-draft-helpers";
import { cn } from "@/lib/utils";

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
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [draft, setDraft] = useState<DraftGrid>(() => buildInitialDraft(payload));
  const [viewMode, setViewMode] = useState<"focused" | "matrix">("focused");
  const [mobileShowDetail, setMobileShowDetail] = useState(hasExplicitSelection);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>(
    () => payload?.assessments.at(0)?.id ?? ""
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [initialPreset, setInitialPreset] = useState<AssessmentPresetKey | null>(null);
  const [editing, setEditing] = useState<GradebookAssessmentCol | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GradebookAssessmentCol | null>(null);

  const changedCount = useMemo(
    () => (payload ? countChangedCells(payload.students, payload.assessments, draft) : 0),
    [payload, draft]
  );

  if (!payload) {
    return (
      <EmptyState
        icon={<ClipboardList className="size-6" />}
        title="Belum ada penugasan mengajar aktif"
        description="Tetapkan guru & mata pelajaran pada menu Rombel & Penugasan untuk mulai mengisi penilaian."
      />
    );
  }

  const activePayload = payload;
  const effectiveKktp = activePayload.kkmOverride ?? activePayload.policy.defaultKktp ?? 75;
  const isQualitative = activePayload.policy.scaleType === "QUALITATIVE";
  const noAssessments = activePayload.assessments.length === 0;
  const hasContent = !noAssessments && activePayload.students.length > 0;
  const activeAssessment =
    activePayload.assessments.find((a) => a.id === selectedAssessmentId) ??
    activePayload.assessments.at(0) ??
    null;

  function openCreateDialog(preset: AssessmentPresetKey | null = null): void {
    setEditing(null);
    setInitialPreset(preset);
    setDialogOpen(true);
  }

  function handleSaveScores(): void {
    const entries = flattenDraftEntries(activePayload.students, activePayload.assessments, draft);
    startTransition(async () => {
      const res = await saveAssessmentScoresAction({ teachingAssignmentId: activePayload.assignment.id, termId, entries });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Nilai berhasil disimpan.");
      router.refresh();
    });
  }

  function confirmDeleteAssessment(): void {
    const target = deleteTarget;
    if (!target) return;
    startTransition(async () => {
      const res = await deleteAssessmentAction({ id: target.id, teachingAssignmentId: activePayload.assignment.id });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(`Penilaian "${target.title}" dihapus.`);
      setDeleteTarget(null);
      router.refresh();
    });
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[272px_minmax(0,1fr)]">
      <div className={cn(STICKY_SIDEBAR_CLASS, mobileShowDetail ? "hidden lg:block" : "block")}>
        <Scrollable className={STICKY_SIDEBAR_SCROLL_CLASS}>
          <AssessmentAssignmentSidebar
            assignments={assignments}
            activeId={activePayload.assignment.id}
            onSelect={(id) => { setMobileShowDetail(true); onSelectAssignment(id); }}
          />
        </Scrollable>
      </div>

      <div className={cn("min-w-0 space-y-3", mobileShowDetail ? "block" : "hidden lg:block")}>
        <GradebookHeader
          assignment={activePayload.assignment}
          effectiveKktp={isQualitative ? null : effectiveKktp}
          canWrite={canWrite}
          hasAssessments={!noAssessments}
          hasStudents={activePayload.students.length > 0}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onCreateAssessment={() => { openCreateDialog(null); }}
          onBackToList={() => { setMobileShowDetail(false); }}
        />

        {hasContent ? (
          <GradebookContent
            payload={activePayload}
            viewMode={viewMode}
            activeAssessment={activeAssessment}
            effectiveKktp={effectiveKktp}
            draft={draft}
            canWrite={canWrite}
            onSelectAssessment={setSelectedAssessmentId}
            onEditAssessment={(col) => { setEditing(col); setInitialPreset(null); setDialogOpen(true); }}
            onDeleteAssessment={setDeleteTarget}
            onCellChange={(studentId, assessmentId, next) => { setDraft((prev) => setCellInDraft(prev, studentId, assessmentId, next)); }}
            onBulkApplyScores={(assessmentId, updates) => { setDraft((prev) => mergeBulkUpdates(prev, assessmentId, updates)); }}
          />
        ) : (
          <GradebookEmptyState noAssessments={noAssessments} canWrite={canWrite} onQuickCreate={(preset) => { openCreateDialog(preset); }} />
        )}

        <StickySaveBar
          dirtyCount={canWrite ? changedCount : 0}
          label={`${changedCount} nilai berubah`}
          isSaving={isPending}
          saveLabel="Simpan Nilai"
          onSave={handleSaveScores}
          onReset={() => { setDraft(buildInitialDraft(activePayload)); }}
        />
      </div>

      <GradebookDialogs
        dialogOpen={dialogOpen}
        onDialogOpenChange={setDialogOpen}
        teachingAssignmentId={activePayload.assignment.id}
        termId={termId}
        isK13={activePayload.curriculumType === "KURIKULUM_2013"}
        components={activePayload.policy.components}
        objectives={activePayload.objectives}
        editing={editing}
        initialPreset={initialPreset}
        deleteTarget={deleteTarget}
        onClearDeleteTarget={() => { setDeleteTarget(null); }}
        isDeleting={isPending}
        onConfirmDelete={confirmDeleteAssessment}
      />
    </div>
  );
}
