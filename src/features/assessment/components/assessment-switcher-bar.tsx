"use client";

import { ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import type {
  GradebookAssessmentCol,
  GradebookScoreCell,
  GradebookStudentRow,
} from "@/features/assessment/types/assessment.types";
import {
  computeAssessmentStats,
  TECHNIQUE_LABELS,
} from "@/features/assessment/utils/assessment-ux-helpers";

interface AssessmentSwitcherBarProps {
  assessments: GradebookAssessmentCol[];
  activeAssessment: GradebookAssessmentCol;
  students: GradebookStudentRow[];
  draft: Partial<Record<string, Partial<Record<string, GradebookScoreCell>>>>;
  isQualitative: boolean;
  effectiveKktp: number;
  canWrite: boolean;
  onSelect: (id: string) => void;
  onEdit: (col: GradebookAssessmentCol) => void;
  onDelete: (col: GradebookAssessmentCol) => void;
}

function buildAssessmentOptions(
  assessments: readonly GradebookAssessmentCol[],
  students: readonly GradebookStudentRow[],
  draft: Partial<Record<string, Partial<Record<string, GradebookScoreCell>>>>,
  isQualitative: boolean,
  effectiveKktp: number
): OptionItem[] {
  return assessments.map((col, idx) => {
    const st = computeAssessmentStats({
      students,
      draft,
      assessmentId: col.id,
      maxScore: col.maxScore,
      isQualitative,
      effectiveKktp,
    });
    return {
      value: col.id,
      label: `${idx + 1}. ${col.title}`,
      description: `${st.gradedCount}/${st.totalCount} siswa dinilai · ${col.date}`,
    };
  });
}

export function AssessmentSwitcherBar({
  assessments,
  activeAssessment,
  students,
  draft,
  isQualitative,
  effectiveKktp,
  canWrite,
  onSelect,
  onEdit,
  onDelete,
}: AssessmentSwitcherBarProps): React.JSX.Element {
  const activeIndex = assessments.findIndex((a) => a.id === activeAssessment.id);
  const prevItem = activeIndex > 0 ? assessments.at(activeIndex - 1) : undefined;
  const nextItem =
    activeIndex >= 0 && activeIndex < assessments.length - 1
      ? assessments.at(activeIndex + 1)
      : undefined;

  const options = useMemo(
    () => buildAssessmentOptions(assessments, students, draft, isQualitative, effectiveKktp),
    [assessments, students, draft, isQualitative, effectiveKktp]
  );

  const activeStats = computeAssessmentStats({
    students,
    draft,
    assessmentId: activeAssessment.id,
    maxScore: activeAssessment.maxScore,
    isQualitative,
    effectiveKktp,
  });

  const metaParts = [
    `${activeStats.gradedCount}/${activeStats.totalCount} dinilai`,
    TECHNIQUE_LABELS[activeAssessment.technique],
    activeAssessment.date,
  ];
  if (activeAssessment.objectiveCodes.length > 0) {
    metaParts.push(`TP: ${activeAssessment.objectiveCodes.join(", ")}`);
  }
  if (!isQualitative && activeStats.averageScore !== null) {
    metaParts.push(`Rata-rata ${activeStats.averageScore}`);
  }

  return (
    <div className="rounded-[20px] border border-border bg-card p-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1">
          <InputOption
            value={activeAssessment.id}
            onValueChange={(id) => {
              if (id) onSelect(id);
            }}
            options={options}
            clearable={false}
            size="sm"
            placeholder="Pilih penilaian..."
          />
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <span className="px-1.5 text-xs font-medium text-muted-foreground tabular-nums">
            {activeIndex + 1}/{assessments.length}
          </span>
          {assessments.length > 1 ? (
            <>
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                disabled={!prevItem}
                aria-label="Penilaian sebelumnya"
                onClick={() => {
                  if (prevItem) onSelect(prevItem.id);
                }}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                disabled={!nextItem}
                aria-label="Penilaian berikutnya"
                onClick={() => {
                  if (nextItem) onSelect(nextItem.id);
                }}
              >
                <ChevronRight className="size-4" />
              </Button>
            </>
          ) : null}
          {canWrite ? (
            <>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Edit penilaian ini"
                onClick={() => {
                  onEdit(activeAssessment);
                }}
              >
                <Pencil className="size-3.5 text-muted-foreground" />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Hapus penilaian ini"
                onClick={() => {
                  onDelete(activeAssessment);
                }}
              >
                <Trash2 className="size-3.5 text-destructive" />
              </Button>
            </>
          ) : null}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        <span className="tabular-nums">{metaParts.join(" · ")}</span>
        {isQualitative ? (
          <span>
            <strong className="text-foreground">BB</strong> Belum ·{" "}
            <strong className="text-foreground">MB</strong> Mulai ·{" "}
            <strong className="text-foreground">BSH</strong> Sesuai Harapan ·{" "}
            <strong className="text-foreground">BSB</strong> Sangat Baik
          </span>
        ) : null}
      </div>
    </div>
  );
}
