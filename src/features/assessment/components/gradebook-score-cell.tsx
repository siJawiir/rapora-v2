"use client";

import { useState } from "react";
import { InputNumber } from "@/components/ui/input-number";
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

const PAUD_CODES = ["BB", "MB", "BSH", "BSB"] as const;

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
      <div className="flex items-center gap-1">
        {PAUD_CODES.map((code) => (
          <button
            key={code}
            type="button"
            disabled={!canWrite}
            onClick={() => {
              onChange({
                ...cell,
                qualitative: cell.qualitative === code ? null : code,
              });
            }}
            className={cn(
              "h-7 rounded border px-1.5 text-[10px] font-semibold transition-colors",
              cell.qualitative === code
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:bg-muted"
            )}
          >
            {code}
          </button>
        ))}
      </div>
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
          onKeyDown={(e) => { handleGridKeyDown(e, rowIndex, colIndex); }}
          onValueChange={(val) => {
            onChange({
              ...cell,
              score: val === null ? null : Math.min(Math.max(val, 0), maxScore),
            });
          }}
          placeholder="—"
          containerClassName={cn(
            "h-8 w-20 rounded-lg",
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
            onClick={() => { setShowRemedial((prev) => !prev); }}
            className={cn(
              "rounded border px-1.5 py-1 text-[10px] font-medium",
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
          containerClassName="h-7 w-20 rounded-lg border-amber-400/70"
          className="px-2 text-center text-[11px]"
        />
      ) : null}
    </div>
  );
}
