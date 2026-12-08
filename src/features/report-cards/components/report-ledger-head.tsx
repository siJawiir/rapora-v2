"use client";

import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

export interface ReportLedgerSubjectCol {
  id: string;
  code: string;
  name: string;
  order: number;
}

interface ReportLedgerHeadProps {
  subjectCols: ReportLedgerSubjectCol[];
}

export function ReportLedgerHead({
  subjectCols,
}: ReportLedgerHeadProps): React.JSX.Element {
  return (
    <TableHeader>
      <TableRow>
        <TableHead className="w-12">No</TableHead>
        <TableHead className="sticky left-0 z-20 min-w-48 bg-muted/80 backdrop-blur-xs">
          Siswa
        </TableHead>
        {subjectCols.map((sub) => (
          <TableHead key={sub.id} className="min-w-20 text-right" title={sub.name}>
            {sub.code}
          </TableHead>
        ))}
        <TableHead className="text-right">Rata</TableHead>
        <TableHead className="text-right">S/I/A</TableHead>
      </TableRow>
    </TableHeader>
  );
}
