"use client";

import { TableCell, TableRow } from "@/components/ui/table";
import type {
  CocurricularStudentRow,
  ProfileDimensionOption,
} from "@/features/assessment/types/assessment.types";
import { cn } from "@/lib/utils";

interface CocurricularRatingRowProps {
  student: CocurricularStudentRow;
  rowIndex: number;
  dimensions: ProfileDimensionOption[];
  ratings: Partial<Record<string, string>>;
  canWrite: boolean;
  onRate: (studentId: string, dimensionCode: string, rating: string) => void;
}

const RATING_CODES = ["BB", "MB", "BSH", "BSB"] as const;

export function CocurricularRatingRow({
  student,
  rowIndex,
  dimensions,
  ratings,
  canWrite,
  onRate,
}: CocurricularRatingRowProps): React.JSX.Element {
  return (
    <TableRow>
      <TableCell className="sticky left-0 z-10 min-w-52 bg-card shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]">
        <p className="truncate text-sm font-medium text-foreground">
          {String(student.rollNumber ?? rowIndex + 1).padStart(2, "0")}.{" "}
          {student.fullName}
        </p>
        <p className="text-[11px] text-muted-foreground tabular-nums">
          NIS {student.nis ?? "-"}
        </p>
      </TableCell>

      {dimensions.map((dim) => {
        const current = ratings[dim.code] ?? "";
        return (
          <TableCell key={dim.code}>
            <div className="flex items-center gap-1">
              {RATING_CODES.map((code) => (
                <button
                  key={code}
                  type="button"
                  disabled={!canWrite}
                  onClick={() => {
                    onRate(student.studentId, dim.code, current === code ? "" : code);
                  }}
                  className={cn(
                    "h-7 rounded border px-1.5 text-[10px] font-semibold transition-colors",
                    current === code
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-muted"
                  )}
                >
                  {code}
                </button>
              ))}
            </div>
          </TableCell>
        );
      })}
    </TableRow>
  );
}
