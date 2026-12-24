"use client";

import { ArrowLeft, Camera, Layers, ListChecks, Plus, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SegmentedControl,
  type SegmentedOption,
} from "@/components/ui/segmented-control";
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

  const modeOptions: SegmentedOption<GradebookViewMode>[] = [];
  if (hasAssessments && hasStudents) {
    modeOptions.push(
      { value: "focused", label: "Fokus", icon: ListChecks },
      { value: "matrix", label: "Rekap", icon: Table2 }
    );
  }
  if (isEarlyChildhood && hasStudents) {
    modeOptions.push({
      value: "photos",
      label: "Foto",
      icon: Camera,
      count: photoCount,
    });
  }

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
        <h2 className="line-clamp-2 text-base font-semibold tracking-[-0.015em] text-foreground">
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
          >
            <Layers className="size-3.5 text-primary" />
            <span>Tarik Tugas ({pendingTemplateCount})</span>
          </Button>
        ) : null}

        {modeOptions.length > 1 ? (
          <SegmentedControl
            options={modeOptions}
            value={viewMode}
            onValueChange={onViewModeChange}
            size="sm"
            ariaLabel="Mode tampilan penilaian"
          />
        ) : null}

        {canWrite ? (
          <Button type="button" size="sm" onClick={onCreateAssessment}>
            <Plus className="size-3.5" />
            <span>Tambah Penilaian</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
