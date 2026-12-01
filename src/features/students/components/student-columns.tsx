"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { DataTableColumnDef } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import type { StudentTableRow } from "@/features/students/schemas/student.schemas";

export function getStudentColumns(): DataTableColumnDef<StudentTableRow>[] {
  return [
    {
      accessorKey: "fullName",
      header: "Nama Siswa",
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="min-w-44">
            <Link
              href={`/app/students/${s.id}`}
              className="font-semibold text-foreground hover:text-primary hover:underline"
            >
              {s.fullName}
            </Link>
            <p className="text-xs text-muted-foreground">
              {s.gender === "L" ? "Laki-laki" : "Perempuan"} · NIS{" "}
              {s.nis ?? "-"} · NISN {s.nisn ?? "-"}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "activeClassName",
      header: "Rombel Aktif",
      cell: ({ row }) =>
        row.original.activeClassName ? (
          <Badge variant="default">{row.original.activeClassName}</Badge>
        ) : (
          <span className="text-xs text-muted-foreground">Belum ditempatkan</span>
        ),
    },
    {
      accessorKey: "primaryGuardianName",
      header: "Wali Utama",
      cell: ({ row }) => (
        <div className="text-xs">
          <p className="font-medium text-foreground">
            {row.original.primaryGuardianName ?? "-"}
          </p>
          <p className="text-muted-foreground">
            {row.original.primaryGuardianPhone ?? "-"}
          </p>
        </div>
      ),
    },
    {
      accessorKey: "maskedNik",
      header: "NIK",
      cell: ({ row }) => (
        <span className="text-xs tabular-nums text-muted-foreground">
          {row.original.maskedNik}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge
          status={row.original.status === "ACTIVE" ? "active" : "inactive"}
          label={row.original.status === "ACTIVE" ? "Aktif" : row.original.status}
        />
      ),
    },
  ];
}
