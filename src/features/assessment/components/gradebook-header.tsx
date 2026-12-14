"use client";

import { ArrowLeft, Camera, Layers, ListChecks, Plus, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  AssessmentAssignmentOption,
  GradebookViewMode,
} from "@/features/assessment/types/assessment.types";

interface GradebookHeaderProps {
  assignment: AssessmentAssignmentOption;
  effectiveKktp: number | null;
  canWrite: boolean;
  hasAssessments: boolean;
  hasStudents: boolean;
  isEarlyChildhood: boolean;
  photoCount: number;
  pendingTemplateCount: number;
  isSyncingTemplates: boolean;
  viewMode: GradebookViewMode;
  onViewModeChange: (mode: GradebookViewMode) => void;
  onSyncTemplates: () => void;
  onCreateAssessment: () => void;
  onBackToList: () => void;
}

export function GradebookHeader({
  assignment,
  effectiveKktp,
  canWrite,
  hasAssessments,
  hasStudents,
  isEarlyChildhood,
  photoCount,
  pendingTemplateCount,
  isSyncingTemplates,
  viewMode,
  onViewModeChange,
  onSyncTemplates,
  onCreateAssessment,
  onBackToList,
}: GradebookHeaderProps): React.JSX.Element {
  const metaParts = [assignment.classGroupName, `${assignment.studentCount} siswa`];
  if (effectiveKktp !== null) metaParts.push(`KKTP ${effectiveKktp}`);
  if (!assignment.isMine) metaParts.push(assignment.staffName);

  const nextScoreMode: GradebookViewMode =
    viewMode === "focused" ? "matrix" : "focused";

  return (
    <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1 space-y-1">
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline lg:hidden"
        >
          <ArrowLeft className="size-3.5" />
          <span>Semua Mapel</span>
        </button>
        <h2 className="line-clamp-2 text-base font-semibold text-foreground">
          {assignment.subjectName}
        </h2>
        <p className="text-xs text-muted-foreground tabular-nums">
          {metaParts.join(" · ")}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {canWrite && pendingTemplateCount > 0 ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isSyncingTemplates}
            onClick={onSyncTemplates}
            className="h-9 sm:h-8"
          >
            <Layers className="size-3.5 text-primary" />
            <span>Tarik Tugas Standar ({pendingTemplateCount})</span>
          </Button>
        ) : null}

        {isEarlyChildhood && hasStudents ? (
          <Button
            type="button"
            size="sm"
            variant={viewMode === "photos" ? "default" : "outline"}
            onClick={() => {
              onViewModeChange(viewMode === "photos" ? "focused" : "photos");
            }}
            className="h-9 sm:h-8"
          >
            <Camera className="size-3.5" />
            <span>Foto Siswa ({photoCount})</span>
          </Button>
        ) : null}

        {hasAssessments && hasStudents ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              onViewModeChange(nextScoreMode);
            }}
            className="h-9 sm:h-8"
          >
            {viewMode === "focused" ? (
              <>
                <Table2 className="size-3.5" />
                <span>Lihat Rekap</span>
              </>
            ) : (
              <>
                <ListChecks className="size-3.5" />
                <span>Input Nilai</span>
              </>
            )}
          </Button>
        ) : null}

        {canWrite ? (
          <Button
            type="button"
            size="sm"
            onClick={onCreateAssessment}
            className="h-9 sm:h-8"
          >
            <Plus className="size-3.5" />
            <span>Tambah Penilaian</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
