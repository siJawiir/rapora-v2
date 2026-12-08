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
    `${activeStats.gradedCount}/${activeStats.totalCount} siswa dinilai`,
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
    <div className="space-y-2.5 rounded-xl border border-border bg-card p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-muted-foreground tabular-nums">
          Sedang Menilai ({activeIndex + 1} dari {assessments.length})
        </span>
        <div className="flex items-center gap-1">
          {assessments.length > 1 ? (
            <>
              <Button type="button" size="icon-sm" variant="outline" disabled={!prevItem} aria-label="Penilaian sebelumnya" onClick={() => { if (prevItem) onSelect(prevItem.id); }}>
                <ChevronLeft className="size-4" />
              </Button>
              <Button type="button" size="icon-sm" variant="outline" disabled={!nextItem} aria-label="Penilaian berikutnya" onClick={() => { if (nextItem) onSelect(nextItem.id); }}>
                <ChevronRight className="size-4" />
              </Button>
            </>
          ) : null}
          {canWrite ? (
            <>
              <Button type="button" size="icon-sm" variant="ghost" aria-label="Edit penilaian ini" onClick={() => { onEdit(activeAssessment); }}>
                <Pencil className="size-3.5 text-muted-foreground" />
              </Button>
              <Button type="button" size="icon-sm" variant="ghost" aria-label="Hapus penilaian ini" onClick={() => { onDelete(activeAssessment); }}>
                <Trash2 className="size-3.5 text-destructive" />
              </Button>
            </>
          ) : null}
        </div>
      </div>

      <InputOption
        value={activeAssessment.id}
        onValueChange={(id) => { if (id) onSelect(id); }}
        options={options}
        clearable={false}
        placeholder="Pilih penilaian..."
      />

      <p className="text-xs text-muted-foreground tabular-nums">{metaParts.join(" · ")}</p>

      {isQualitative ? (
        <p className="rounded-lg bg-muted/40 px-2.5 py-1.5 text-[11px] text-muted-foreground">
          <strong className="text-foreground">BB</strong> Belum Berkembang ·{" "}
          <strong className="text-foreground">MB</strong> Mulai Berkembang ·{" "}
          <strong className="text-foreground">BSH</strong> Berkembang Sesuai Harapan ·{" "}
          <strong className="text-foreground">BSB</strong> Sangat Baik
        </p>
      ) : null}
    </div>
  );
}
