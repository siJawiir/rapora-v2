"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableHead } from "@/components/ui/table";
import type { GradebookAssessmentCol } from "@/features/assessment/types/assessment.types";
import { cn } from "@/lib/utils";

interface GradebookColHeadProps {
  assessment: GradebookAssessmentCol;
  isQualitative: boolean;
  canWrite: boolean;
  onEdit: (col: GradebookAssessmentCol) => void;
  onDelete: (col: GradebookAssessmentCol) => void;
}

export function GradebookColHead({
  assessment,
  isQualitative,
  canWrite,
  onEdit,
  onDelete,
}: GradebookColHeadProps): React.JSX.Element {
  const purposeLabel =
    assessment.purpose === "FORMATIVE"
      ? "Formatif"
      : assessment.componentKey ?? "Sumatif";

  return (
    <TableHead
      className={cn(
        "bg-surface-subtle py-2.5 align-top whitespace-normal",
        isQualitative
          ? "w-[220px] max-w-[240px] min-w-[220px]"
          : "w-[176px] max-w-[204px] min-w-[176px]"
      )}
    >
      <div className="flex items-start justify-between gap-1.5">
        <span
          className="line-clamp-2 min-w-0 flex-1 text-xs leading-snug font-semibold tracking-normal text-foreground normal-case"
          title={assessment.title}
        >
          {assessment.title}
        </span>
        {canWrite ? (
          <span className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              aria-label={`Edit ${assessment.title}`}
              onClick={() => {
                onEdit(assessment);
              }}
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Pencil className="size-3" />
            </button>
            <button
              type="button"
              aria-label={`Hapus ${assessment.title}`}
              onClick={() => {
                onDelete(assessment);
              }}
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3" />
            </button>
          </span>
        ) : null}
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-1">
        <Badge
          variant={assessment.purpose === "SUMMATIVE" ? "default" : "outline"}
          className="px-2 py-0 text-[10px]"
        >
          {purposeLabel}
        </Badge>
        {!isQualitative ? (
          <span className="text-[10px] font-medium text-muted-foreground normal-case tabular-nums">
            Maks {assessment.maxScore}
          </span>
        ) : null}
      </div>
    </TableHead>
  );
}
