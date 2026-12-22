"use client";

import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InputNumber } from "@/components/ui/input-number";
import { QualitativeRatingPills } from "@/features/assessment/components/qualitative-rating-pills";
import type { GradingPolicyConfig } from "@/features/assessment/engine/grading-types";
import type {
  GradebookAssessmentCol,
  GradebookObjectiveOption,
  GradebookScoreCell,
  GradebookStudentRow,
} from "@/features/assessment/types/assessment.types";
import { isCellNeedsRemedial } from "@/features/assessment/utils/assessment-ux-helpers";
import { buildStudentLiveGrade } from "@/features/assessment/utils/policy-resolver";
import type { GradingCalculationResult } from "@/lib/grading/grading-types";
import { cn } from "@/lib/utils";

interface FocusedStudentRowProps {
  student: GradebookStudentRow;
  rowIndex: number;
  maxScore: number;
  effectiveKktp: number;
  kkmOverride: number | null;
  policy: GradingPolicyConfig;
  assessments: GradebookAssessmentCol[];
  objectives: GradebookObjectiveOption[];
  rowCells: Partial<Record<string, GradebookScoreCell>>;
  cell: GradebookScoreCell;
  canWrite: boolean;
  onChange: (next: GradebookScoreCell) => void;
  onNavigateRow: (nextIndex: number) => void;
}

function formatLiveSummary(liveGrade: GradingCalculationResult): string | null {
  if (liveGrade.mode === "NUMERIC_100") {
    return `${liveGrade.general?.finalScore ?? "—"} ${liveGrade.general?.predicate ?? ""}`.trim();
  }
  if (liveGrade.mode === "K13_DUAL") {
    return `KI-3 ${liveGrade.knowledge?.finalScore ?? "—"} · KI-4 ${liveGrade.skill?.finalScore ?? "—"}`;
  }
  return null;
}

function handleRowKeyDown(
  e: React.KeyboardEvent<HTMLInputElement>,
  rowIndex: number,
  onNavigateRow: (nextIndex: number) => void
): void {
  if (e.key === "Enter" || e.key === "ArrowDown") {
    e.preventDefault();
    onNavigateRow(rowIndex + 1);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    onNavigateRow(rowIndex - 1);
  }
}

export function FocusedStudentRow({
  student,
  rowIndex,
  maxScore,
  effectiveKktp,
  kkmOverride,
  policy,
  assessments,
  objectives,
  rowCells,
  cell,
  canWrite,
  onChange,
  onNavigateRow,
}: FocusedStudentRowProps): React.JSX.Element {
  const isQualitative = policy.scaleType === "QUALITATIVE";
  const showRemedial = !isQualitative && !cell.isExcused && cell.score !== null && maxScore > 0 && (cell.score / maxScore) * 100 < effectiveKktp;
  const needsRemedial = !isQualitative && isCellNeedsRemedial(cell, maxScore, effectiveKktp);

  const liveGrade = useMemo(
    () => buildStudentLiveGrade({ studentCallName: student.callName, policy, kkmOverride, assessments, objectives, cellValues: rowCells }),
    [student.callName, policy, kkmOverride, assessments, objectives, rowCells]
  );

  const liveSummary = formatLiveSummary(liveGrade);
  const autoDesc = liveGrade.general?.autoDescription ?? liveGrade.knowledge?.autoDescription ?? "";

  function updateScoreValue(val: number | null, field: "score" | "remedialScore"): void {
    const clamped = val === null ? null : Math.min(Math.max(val, 0), maxScore);
    onChange({ ...cell, [field]: clamped });
  }

  return (
    <div className={cn("flex flex-col gap-2.5 px-4 py-3 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between", needsRemedial && "bg-rose-50/40 dark:bg-rose-950/10")}>
      <div className="flex min-w-0 items-center justify-between gap-2 sm:flex-1">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {String(student.rollNumber ?? rowIndex + 1).padStart(2, "0")}. {student.fullName}
          </p>
          <p className="text-[11px] text-muted-foreground tabular-nums">
            NIS {student.nis ?? "-"}{needsRemedial ? " · Perlu remedial" : ""}
          </p>
        </div>
        {liveSummary ? (
          <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums sm:hidden" title={autoDesc}>
            {liveSummary}
          </span>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        {cell.isExcused ? <Badge variant="secondary">Izin / Bebas</Badge> : null}

        {isQualitative && !cell.isExcused ? (
          <QualitativeRatingPills size="md" fullWidth value={cell.qualitative} disabled={!canWrite} onChange={(qualitative) => { onChange({ ...cell, qualitative }); }} />
        ) : null}

        {!isQualitative && !cell.isExcused ? (
          <div className="flex items-center gap-1.5">
            <InputNumber
              allowDecimal
              thousandSeparator={false}
              min={0}
              max={maxScore}
              size="sm"
              disabled={!canWrite}
              data-focus-row={rowIndex}
              value={cell.score}
              onKeyDown={(e) => { handleRowKeyDown(e, rowIndex, onNavigateRow); }}
              onValueChange={(val) => { updateScoreValue(val, "score"); }}
              placeholder="0–100"
              containerClassName={cn("h-9 w-22 rounded-full sm:h-8 sm:w-20", needsRemedial && "border-rose-400 bg-white dark:bg-rose-950/30")}
              className={cn("px-2 text-center text-sm font-semibold", needsRemedial && "text-rose-700 dark:text-rose-300")}
            />
            {showRemedial || cell.remedialScore !== null ? (
              <InputNumber
                allowDecimal
                thousandSeparator={false}
                min={0}
                max={maxScore}
                size="sm"
                disabled={!canWrite}
                value={cell.remedialScore}
                onValueChange={(val) => { updateScoreValue(val, "remedialScore"); }}
                placeholder="Rem"
                title="Nilai remedial"
                containerClassName="h-9 w-20 rounded-full border-amber-400/80 sm:h-8"
                className="px-2 text-center text-xs font-medium"
              />
            ) : null}
          </div>
        ) : null}

        <div className="flex shrink-0 items-center gap-2">
          {canWrite ? (
            <Button type="button" size="xs" variant={cell.isExcused ? "secondary" : "outline"} onClick={() => { onChange({ ...cell, isExcused: !cell.isExcused }); }} className="h-9 px-3 sm:h-8">
              {cell.isExcused ? "Batal Izin" : "Izin"}
            </Button>
          ) : null}
          {liveSummary ? (
            <span className="hidden min-w-20 text-right text-xs font-medium text-muted-foreground tabular-nums sm:inline" title={autoDesc}>
              {liveSummary}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
