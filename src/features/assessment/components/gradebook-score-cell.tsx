"use client";

import { useState } from "react";
import { InputNumber } from "@/components/ui/input-number";
import { QualitativeRatingPills } from "@/features/assessment/components/qualitative-rating-pills";
import type { GradebookScoreCell } from "@/features/assessment/types/assessment.types";
import { cn } from "@/lib/utils";

interface GradebookScoreCellProps {
  rowIndex: number;
  colIndex: number;
  maxScore: number;
  kktp: number;
  isQualitative: boolean;
  cell: GradebookScoreCell;
  canWrite: boolean;
  onChange: (next: GradebookScoreCell) => void;
}

function handleGridKeyDown(
  e: React.KeyboardEvent<HTMLInputElement>,
  rowIndex: number,
  colIndex: number
): void {
  let targetRow = rowIndex;
  const targetCol = colIndex;
  if (e.key === "Enter" || e.key === "ArrowDown") {
    e.preventDefault();
    targetRow += 1;
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    targetRow -= 1;
  } else {
    return;
  }
  const el = document.querySelector<HTMLInputElement>(
    `input[data-gb-pos="${targetRow}-${targetCol}"]`
  );
  el?.focus();
  el?.select();
}

export function GradebookScoreCellInput({
  rowIndex,
  colIndex,
  maxScore,
  kktp,
  isQualitative,
  cell,
  canWrite,
  onChange,
}: GradebookScoreCellProps): React.JSX.Element {
  const [showRemedial, setShowRemedial] = useState(
    cell.remedialScore !== null
  );

  if (isQualitative) {
    return (
      <QualitativeRatingPills
        size="sm"
        value={cell.qualitative}
        disabled={!canWrite}
        onChange={(qualitative) => {
          onChange({ ...cell, qualitative });
        }}
      />
    );
  }

  const normalized =
    cell.score !== null && maxScore > 0 ? (cell.score / maxScore) * 100 : null;
  const belowKktp = normalized !== null && normalized < kktp;

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1">
        <InputNumber
          allowDecimal
          thousandSeparator={false}
          min={0}
          max={maxScore}
          size="sm"
          disabled={!canWrite}
          data-gb-pos={`${rowIndex}-${colIndex}`}
          value={cell.score}
          onKeyDown={(e) => {
            handleGridKeyDown(e, rowIndex, colIndex);
          }}
          onValueChange={(val) => {
            onChange({
              ...cell,
              score: val === null ? null : Math.min(Math.max(val, 0), maxScore),
            });
          }}
          placeholder="—"
          containerClassName={cn(
            "h-8 w-20 rounded-full",
            belowKktp && "border-rose-400 bg-rose-50 dark:bg-rose-950/30"
          )}
          className={cn(
            "px-2 text-center text-xs font-medium",
            belowKktp && "text-rose-700 dark:text-rose-300"
          )}
        />
        {(belowKktp || cell.remedialScore !== null) && canWrite ? (
          <button
            type="button"
            title="Nilai Remedial"
            onClick={() => {
              setShowRemedial((prev) => !prev);
            }}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-full border px-2 text-[10px] font-semibold transition-colors",
              cell.remedialScore !== null
                ? "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            Rem
          </button>
        ) : null}
      </div>

      {showRemedial ? (
        <InputNumber
          allowDecimal
          thousandSeparator={false}
          min={0}
          max={maxScore}
          size="sm"
          disabled={!canWrite}
          value={cell.remedialScore}
          onValueChange={(val) => {
            onChange({
              ...cell,
              remedialScore:
                val === null ? null : Math.min(Math.max(val, 0), maxScore),
            });
          }}
          placeholder="Remedial..."
          containerClassName="h-7 w-20 rounded-full border-amber-400/70"
          className="px-2 text-center text-[11px]"
        />
      ) : null}
    </div>
  );
}
