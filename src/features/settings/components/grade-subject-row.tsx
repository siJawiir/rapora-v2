"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { GradeSubjectRowItem } from "@/features/settings/components/grade-subject-dialog";

interface GradeSubjectRowProps {
  item: GradeSubjectRowItem;
  disabled: boolean;
  onEdit: (item: GradeSubjectRowItem) => void;
  onDelete: (item: GradeSubjectRowItem) => void;
}

export function GradeSubjectRow({
  item,
  disabled,
  onEdit,
  onDelete,
}: GradeSubjectRowProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-bold text-muted-foreground tabular-nums">
            {item.reportOrder}
          </span>
          <span className="font-semibold text-foreground">{item.subjectName}</span>
          <Badge variant="outline">{item.subjectCode}</Badge>
          {item.isMandatory ? null : <Badge variant="secondary">Pilihan</Badge>}
        </div>

        <p className="pl-8 text-xs text-muted-foreground">
          {item.gradingPolicyName}
          {item.kkm !== null ? ` · KKTP ${item.kkm}` : ""}
          {item.weeklyHours !== null ? ` · ${item.weeklyHours} JP/minggu` : ""}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          disabled={disabled}
          aria-label={`Edit ${item.subjectName}`}
          onClick={() => { onEdit(item); }}
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          disabled={disabled}
          aria-label={`Hapus ${item.subjectName}`}
          onClick={() => { onDelete(item); }}
        >
          <Trash2 className="size-4 text-destructive" />
        </Button>
      </div>
    </div>
  );
}
