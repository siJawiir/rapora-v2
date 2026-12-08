"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableHead } from "@/components/ui/table";
import type { GradebookAssessmentCol } from "@/features/assessment/types/assessment.types";

interface GradebookColHeadProps {
  assessment: GradebookAssessmentCol;
  canWrite: boolean;
  onEdit: (col: GradebookAssessmentCol) => void;
  onDelete: (col: GradebookAssessmentCol) => void;
}

export function GradebookColHead({
  assessment,
  canWrite,
  onEdit,
  onDelete,
}: GradebookColHeadProps): React.JSX.Element {
  const purposeLabel =
    assessment.purpose === "FORMATIVE"
      ? "Formatif"
      : assessment.componentKey ?? "Sumatif";

  return (
    <TableHead className="min-w-36 align-top">
      <div className="flex items-start justify-between gap-1.5">
        <span className="line-clamp-1 font-semibold text-foreground" title={assessment.title}>
          {assessment.title}
        </span>
        {canWrite && (
          <span className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              aria-label={`Edit ${assessment.title}`}
              onClick={() => { onEdit(assessment); }}
              className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Pencil className="size-3" />
            </button>
            <button
              type="button"
              aria-label={`Hapus ${assessment.title}`}
              onClick={() => { onDelete(assessment); }}
              className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3" />
            </button>
          </span>
        )}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-1">
        <Badge
          variant={assessment.purpose === "SUMMATIVE" ? "default" : "outline"}
          className="px-1.5 py-0 text-[10px]"
        >
          {purposeLabel}
        </Badge>
        <span className="text-[10px] font-normal text-muted-foreground tabular-nums">
          Maks {assessment.maxScore}
        </span>
      </div>
    </TableHead>
  );
}
