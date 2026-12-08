"use client";

import { AssessmentSwitcherBar } from "@/features/assessment/components/assessment-switcher-bar";
import { FocusedAssessmentGrader } from "@/features/assessment/components/focused-assessment-grader";
import { GradebookTable } from "@/features/assessment/components/gradebook-table";
import type {
  GradebookAssessmentCol,
  GradebookPayload,
  GradebookScoreCell,
} from "@/features/assessment/types/assessment.types";
import type { DraftGrid } from "@/features/assessment/utils/gradebook-draft-helpers";

interface GradebookContentProps {
  payload: GradebookPayload;
  viewMode: "focused" | "matrix";
  activeAssessment: GradebookAssessmentCol | null;
  effectiveKktp: number;
  draft: DraftGrid;
  canWrite: boolean;
  onSelectAssessment: (id: string) => void;
  onEditAssessment: (col: GradebookAssessmentCol) => void;
  onDeleteAssessment: (col: GradebookAssessmentCol) => void;
  onCellChange: (
    studentId: string,
    assessmentId: string,
    next: GradebookScoreCell
  ) => void;
  onBulkApplyScores: (
    assessmentId: string,
    updatesByStudentId: Partial<Record<string, GradebookScoreCell>>
  ) => void;
}

export function GradebookContent({
  payload,
  viewMode,
  activeAssessment,
  effectiveKktp,
  draft,
  canWrite,
  onSelectAssessment,
  onEditAssessment,
  onDeleteAssessment,
  onCellChange,
  onBulkApplyScores,
}: GradebookContentProps): React.JSX.Element | null {
  if (viewMode === "matrix") {
    return (
      <GradebookTable
        policy={payload.policy}
        kkmOverride={payload.kkmOverride}
        effectiveKktp={effectiveKktp}
        assessments={payload.assessments}
        objectives={payload.objectives}
        students={payload.students}
        draft={draft}
        canWrite={canWrite}
        onCellChange={onCellChange}
        onEditAssessment={onEditAssessment}
        onDeleteAssessment={onDeleteAssessment}
      />
    );
  }

  if (!activeAssessment) return null;

  return (
    <div className="space-y-3">
      <AssessmentSwitcherBar
        assessments={payload.assessments}
        activeAssessment={activeAssessment}
        students={payload.students}
        draft={draft}
        isQualitative={payload.policy.scaleType === "QUALITATIVE"}
        effectiveKktp={effectiveKktp}
        canWrite={canWrite}
        onSelect={onSelectAssessment}
        onEdit={onEditAssessment}
        onDelete={onDeleteAssessment}
      />
      <FocusedAssessmentGrader
        key={activeAssessment.id}
        assessment={activeAssessment}
        assessments={payload.assessments}
        objectives={payload.objectives}
        students={payload.students}
        policy={payload.policy}
        kkmOverride={payload.kkmOverride}
        effectiveKktp={effectiveKktp}
        draft={draft}
        canWrite={canWrite}
        onCellChange={onCellChange}
        onBulkApplyScores={onBulkApplyScores}
      />
    </div>
  );
}
