"use client";

import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { AssessmentDialog } from "@/features/assessment/components/assessment-dialog";
import type { PolicyComponent } from "@/features/assessment/engine/grading-types";
import type {
  GradebookAssessmentCol,
  GradebookObjectiveOption,
  ParallelAssignmentOption,
} from "@/features/assessment/types/assessment.types";
import type { AssessmentPresetKey } from "@/features/assessment/utils/assessment-ux-helpers";

interface GradebookDialogsProps {
  dialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
  teachingAssignmentId: string;
  termId: string;
  isK13: boolean;
  components: PolicyComponent[];
  objectives: GradebookObjectiveOption[];
  parallelAssignments: ParallelAssignmentOption[];
  editing: GradebookAssessmentCol | null;
  initialPreset: AssessmentPresetKey | null;
  deleteTarget: GradebookAssessmentCol | null;
  onClearDeleteTarget: () => void;
  isDeleting: boolean;
  onConfirmDelete: () => void;
}

export function GradebookDialogs({
  dialogOpen,
  onDialogOpenChange,
  teachingAssignmentId,
  termId,
  isK13,
  components,
  objectives,
  parallelAssignments,
  editing,
  initialPreset,
  deleteTarget,
  onClearDeleteTarget,
  isDeleting,
  onConfirmDelete,
}: GradebookDialogsProps): React.JSX.Element {
  return (
    <>
      <AssessmentDialog
        key={editing?.id ?? initialPreset ?? "new"}
        open={dialogOpen}
        onOpenChange={onDialogOpenChange}
        teachingAssignmentId={teachingAssignmentId}
        termId={termId}
        isK13={isK13}
        components={components}
        objectives={objectives}
        parallelAssignments={parallelAssignments}
        editing={editing}
        initialPreset={initialPreset}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(next) => { if (!next) onClearDeleteTarget(); }}
        title="Hapus Penilaian?"
        description={
          deleteTarget
            ? `Penilaian "${deleteTarget.title}" beserta seluruh nilainya akan dihapus.`
            : ""
        }
        confirmLabel="Hapus Penilaian"
        isLoading={isDeleting}
        onConfirm={onConfirmDelete}
      />
    </>
  );
}
