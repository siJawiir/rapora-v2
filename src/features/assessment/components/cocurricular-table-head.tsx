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
    <TableHeader>
      <TableRow>
        <TableHead className="sticky left-0 z-20 min-w-52 bg-muted/80 backdrop-blur-xs">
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
