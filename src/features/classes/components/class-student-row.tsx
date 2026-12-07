"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getInitials } from "@/lib/utils";

export interface ClassEnrollmentRow {
  id: string;
  rollNumber: number | null;
  student: {
    id: string;
    fullName: string;
    nis: string | null;
    nisn: string | null;
    gender: "L" | "P";
  };
}

interface ClassStudentRowProps {
  enrollment: ClassEnrollmentRow;
  displayOrder: number;
  canManage: boolean;
  disabled: boolean;
  onRemove: (row: ClassEnrollmentRow) => void;
}

export function ClassStudentRow({
  enrollment: en,
  displayOrder,
  canManage,
  disabled,
  onRemove,
}: ClassStudentRowProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-muted/30">
      <span className="w-7 shrink-0 text-xs font-semibold text-muted-foreground tabular-nums">
        {en.rollNumber ?? displayOrder}.
      </span>
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary">
        {getInitials(en.student.fullName)}
      </div>
      <div className="min-w-0 flex-1">
        <Link
          href={`/app/students/${en.student.id}`}
          className="block truncate text-sm font-medium text-foreground hover:text-primary hover:underline"
        >
          {en.student.fullName}
        </Link>
        <p className="text-xs text-muted-foreground tabular-nums">
          NIS: {en.student.nis ?? "-"} · NISN: {en.student.nisn ?? "-"}
        </p>
      </div>
      <Badge variant="secondary" className="shrink-0">
        {en.student.gender}
      </Badge>
      {canManage && (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          aria-label="Keluarkan dari rombel"
          disabled={disabled}
          onClick={() => {
            onRemove(en);
          }}
        >
          <Trash2 className="size-4 text-destructive" />
        </Button>
      )}
    </div>
  );
}
