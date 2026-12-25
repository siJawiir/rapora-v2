"use client";

import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import {
  DataTable,
  type DataTableColumnDef,
} from "@/components/ui/data-table";
import { AttendanceRecapMobileCards } from "@/features/attendance/components/attendance-recap-mobile-cards";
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

interface RecapFlatRow {
  studentId: string;
  rollNumber: number;
  fullName: string;
  nis: string;
  gender: "L" | "P";
  present: number;
  sick: number;
  permit: number;
  absent: number;
  late: number;
  dispensation: number;
  total: number;
  attendanceRate: number | null;
}

export function AttendanceRecapTable({
  rows,
}: AttendanceRecapTableProps): React.JSX.Element {
  const flatRows = useMemo<RecapFlatRow[]>(
    () =>
      rows.map((row, idx) => ({
        studentId: row.studentId,
        rollNumber: row.rollNumber ?? idx + 1,
        fullName: row.fullName,
        nis: row.nis ?? "-",
        gender: row.gender,
        present: row.summary.present,
        sick: row.summary.sick,
        permit: row.summary.permit,
        absent: row.summary.absent,
        late: row.summary.late,
        dispensation: row.summary.dispensation,
        total: row.summary.total,
        attendanceRate: row.summary.attendanceRate,
      })),
    [rows]
  );

  const columns = useMemo<DataTableColumnDef<RecapFlatRow>[]>(
    () => [
      {
        accessorKey: "rollNumber",
        header: "No",
        meta: {
          headerClassName: "w-14",
          cellClassName: "text-xs text-muted-foreground tabular-nums",
        },
      },
      {
        accessorKey: "fullName",
        header: "Siswa",
        cell: ({ row }) => (
          <div>
            <p className="text-sm font-medium text-foreground">
              {row.original.fullName}
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              {row.original.gender} · NIS {row.original.nis}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "present",
        header: "H",
        meta: {
          headerClassName: "text-right",
          cellClassName: "text-right tabular-nums",
        },
      },
      {
        accessorKey: "sick",
        header: "S",
        meta: {
          headerClassName: "text-right",
          cellClassName: "text-right tabular-nums",
        },
      },
      {
        accessorKey: "permit",
        header: "I",
        meta: {
          headerClassName: "text-right",
          cellClassName: "text-right tabular-nums",
        },
      },
      {
        accessorKey: "absent",
        header: "A",
        meta: {
          headerClassName: "text-right",
          cellClassName:
            "text-right font-semibold text-rose-600 tabular-nums dark:text-rose-400",
        },
      },
      {
        accessorKey: "late",
        header: "T",
        meta: {
          headerClassName: "text-right",
          cellClassName: "text-right tabular-nums",
        },
      },
      {
        accessorKey: "dispensation",
        header: "D",
        meta: {
          headerClassName: "text-right",
          cellClassName: "text-right tabular-nums",
        },
      },
      {
        accessorKey: "total",
        header: "Hari",
        meta: {
          headerClassName: "text-right",
          cellClassName: "text-right text-muted-foreground tabular-nums",
        },
      },
      {
        accessorKey: "attendanceRate",
        header: "% Hadir",
        meta: {
          headerClassName: "text-right",
          cellClassName: "text-right",
        },
        cell: ({ row }) => (
          <Badge variant={getRateBadgeVariant(row.original.attendanceRate)}>
            {row.original.attendanceRate === null
              ? "—"
              : `${row.original.attendanceRate}%`}
          </Badge>
        ),
      },
    ],
    []
  );

  return (
    <>
      <AttendanceRecapMobileCards rows={rows} />
      <DataTable
        columns={columns}
        data={flatRows}
        getRowId={(r) => r.studentId}
        defaultPageSize={30}
        pageSizeOptions={[15, 30, 50]}
        showActionColumn={false}
        emptyTitle="Belum ada data rekap"
        emptyDescription="Belum ada data rekap absensi pada periode yang dipilih."
        className="hidden md:block"
      />
    </>
  );
}
