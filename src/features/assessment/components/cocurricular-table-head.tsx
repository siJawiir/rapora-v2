"use client";

import { TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ProfileDimensionOption } from "@/features/assessment/types/assessment.types";

interface CocurricularTableHeadProps {
  studentCount: number;
  dimensions: ProfileDimensionOption[];
}

export function CocurricularTableHead({
  studentCount,
  dimensions,
}: CocurricularTableHeadProps): React.JSX.Element {
  return (
    <TableHeader className="bg-surface-subtle">
      <TableRow className="hover:bg-transparent">
        <TableHead className="sticky left-0 z-20 min-w-52 border-r border-border bg-surface-subtle">
          Siswa ({studentCount})
        </TableHead>
        {dimensions.map((dim) => (
          <TableHead key={dim.code} className="min-w-40">
            {dim.name}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  );
}
