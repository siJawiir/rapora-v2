"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { StudentAttendanceRecapRow } from "@/features/attendance/utils/attendance-helpers";

interface AttendanceRecapTableProps {
  rows: StudentAttendanceRecapRow[];
}

function getRateBadgeVariant(
  rate: number | null
): "default" | "success" | "warning" | "danger" {
  if (rate === null) return "default";
  if (rate >= 90) return "success";
  if (rate >= 75) return "warning";
  return "danger";
}

export function AttendanceRecapTable({
  rows,
}: AttendanceRecapTableProps): React.JSX.Element {
  return (
    <Card className="overflow-hidden">
      <Scrollable orientation="horizontal">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">No</TableHead>
              <TableHead>Siswa</TableHead>
              <TableHead className="text-right">H</TableHead>
              <TableHead className="text-right">S</TableHead>
              <TableHead className="text-right">I</TableHead>
              <TableHead className="text-right">A</TableHead>
              <TableHead className="text-right">T</TableHead>
              <TableHead className="text-right">D</TableHead>
              <TableHead className="text-right">Hari</TableHead>
              <TableHead className="text-right">% Hadir</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={10}
                  className="py-10 text-center text-sm text-muted-foreground"
                >
                  Belum ada data rekap absensi pada periode yang dipilih.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, idx) => (
                <TableRow key={row.studentId}>
                  <TableCell className="text-xs text-muted-foreground tabular-nums">
                    {row.rollNumber ?? idx + 1}
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-medium text-foreground">
                      {row.fullName}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {row.gender === "L" ? "L" : "P"} · NIS {row.nis ?? "-"}
                    </p>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.summary.present}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.summary.sick}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.summary.permit}
                  </TableCell>
                  <TableCell className="text-right font-medium text-rose-600 tabular-nums dark:text-rose-400">
                    {row.summary.absent}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.summary.late}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.summary.dispensation}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground tabular-nums">
                    {row.summary.total}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant={getRateBadgeVariant(row.summary.attendanceRate)}
                    >
                      {row.summary.attendanceRate === null
                        ? "—"
                        : `${row.summary.attendanceRate}%`}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Scrollable>
    </Card>
  );
}
