"use client";

import { Badge } from "@/components/ui/badge";
import type { DataTableColumnDef } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import type { StaffTableRow } from "@/features/staff/schemas/staff.schemas";

export function getStaffColumns(): DataTableColumnDef<StaffTableRow>[] {
  return [
    {
      accessorKey: "fullName",
      header: "Nama & Jabatan",
      cell: ({ row }) => {
        const s = row.original;
        const displayName = [s.frontTitle, s.fullName, s.backTitle]
          .filter(Boolean)
          .join(" ");
        return (
          <div className="min-w-44">
            <p className="font-semibold text-foreground">{displayName}</p>
            <p className="text-xs text-muted-foreground">
              {s.position ?? "Guru"} · {s.employmentStatus ?? "-"}
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: "nip",
      header: "NIP / NIK",
      cell: ({ row }) => (
        <div className="text-xs">
          <p className="font-medium text-foreground">
            {row.original.nip ? `NIP ${row.original.nip}` : "-"}
          </p>
          <p className="text-muted-foreground">NIK {row.original.maskedNik}</p>
        </div>
      ),
    },
    {
      accessorKey: "email",
      header: "Kontak",
      cell: ({ row }) => (
        <div className="text-xs">
          <p className="text-foreground">{row.original.email ?? "-"}</p>
          <p className="text-muted-foreground">{row.original.phone ?? "-"}</p>
        </div>
      ),
    },
    {
      id: "beban",
      header: "Beban Tugas",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1.5">
          {row.original.homeroomCount > 0 && (
            <Badge variant="default">
              Wali ({row.original.homeroomCount})
            </Badge>
          )}
          <Badge variant="secondary">
            {row.original.assignmentCount} Mapel
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge
          status={row.original.status === "ACTIVE" ? "active" : "inactive"}
          label={row.original.status === "ACTIVE" ? "Aktif" : "Nonaktif"}
        />
      ),
    },
  ];
}
