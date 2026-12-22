"use client";

import { TableCell, TableRow } from "@/components/ui/table";
import { QualitativeRatingPills } from "@/features/assessment/components/qualitative-rating-pills";
import type {
  CocurricularStudentRow,
  ProfileDimensionOption,
} from "@/features/assessment/types/assessment.types";

interface CocurricularRatingRowProps {
  student: CocurricularStudentRow;
  rowIndex: number;
  dimensions: ProfileDimensionOption[];
  ratings: Partial<Record<string, string>>;
  canWrite: boolean;
  onRate: (studentId: string, dimensionCode: string, rating: string) => void;
}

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
      <TableCell className="sticky left-0 z-10 min-w-52 border-r border-border bg-card">
        <p className="truncate text-sm font-medium text-foreground">
          {String(student.rollNumber ?? rowIndex + 1).padStart(2, "0")}.{" "}
          {student.fullName}
        </p>
        <p className="text-[11px] text-muted-foreground tabular-nums">
          NIS {student.nis ?? "-"}
        </p>
      </TableCell>

      {dimensions.map((dim) => {
        const current = ratings[dim.code] ?? null;
        return (
          <TableCell key={dim.code} className="align-middle">
            <QualitativeRatingPills
              size="sm"
              value={current}
              disabled={!canWrite}
              onChange={(next) => {
                onRate(student.studentId, dim.code, next ?? "");
              }}
            />
          </TableCell>
        );
      })}
    </TableRow>
  );
}
