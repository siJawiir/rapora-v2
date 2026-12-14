"use client";

import { SubjectPhotoManager } from "@/components/shared/subject-photo-manager";
import { AssessmentSwitcherBar } from "@/features/assessment/components/assessment-switcher-bar";
import { FocusedAssessmentGrader } from "@/features/assessment/components/focused-assessment-grader";
import { GradebookEmptyState } from "@/features/assessment/components/gradebook-empty-state";
import { GradebookTable } from "@/features/assessment/components/gradebook-table";
import type {
  GradebookAssessmentCol,
  GradebookPayload,
  GradebookScoreCell,
  GradebookViewMode,
} from "@/features/assessment/types/assessment.types";
import type { AssessmentPresetKey } from "@/features/assessment/utils/assessment-ux-helpers";
import type { DraftGrid } from "@/features/assessment/utils/gradebook-draft-helpers";

interface GradebookContentProps {
  payload: GradebookPayload;
  termId: string;
  viewMode: GradebookViewMode;
  activeAssessment: GradebookAssessmentCol | null;
  effectiveKktp: number;
  draft: DraftGrid;
  canWrite: boolean;
  onQuickCreate: (preset: AssessmentPresetKey) => void;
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
  termId,
  viewMode,
  activeAssessment,
  effectiveKktp,
  draft,
  canWrite,
  onQuickCreate,
  onSelectAssessment,
  onEditAssessment,
  onDeleteAssessment,
  onCellChange,
  onBulkApplyScores,
}: GradebookContentProps): React.JSX.Element | null {
  if (viewMode === "photos" && payload.isEarlyChildhood) {
    return (
      <SubjectPhotoManager
        key={`photos:${payload.assignment.id}:${termId}`}
        teachingAssignmentId={payload.assignment.id}
        termId={termId}
        subjectName={payload.assignment.subjectName}
        students={payload.students.map((s) => ({
          id: s.studentId,
          rollNumber: s.rollNumber,
          fullName: s.fullName,
          nis: s.nis,
        }))}
        initialPhotos={payload.documentationPhotos}
        canWrite={canWrite}
      />
    );
  }

  const noAssessments = payload.assessments.length === 0;
  if (noAssessments || payload.students.length === 0 || !activeAssessment) {
    return (
      <GradebookEmptyState
        noAssessments={noAssessments}
        canWrite={canWrite}
        onQuickCreate={onQuickCreate}
      />
    );
  }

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
