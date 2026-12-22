"use client";

import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import {
  DataTable,
  type DataTableColumnDef,
} from "@/components/ui/data-table";
import type { AuditLogWithActor } from "@/features/settings/repositories/settings.repository";
import { formatIndonesianDate } from "@/lib/utils";

interface AuditTableCardProps {
  logs: AuditLogWithActor[];
}

interface AuditTableRow {
  id: string;
  createdAt: Date;
  actorName: string;
  actorEmail: string;
  action: string;
  entityType: string;
}

export function AuditTableCard({
  logs,
}: AuditTableCardProps): React.JSX.Element {
  const rows = useMemo<AuditTableRow[]>(
    () =>
      logs.map((log) => ({
        id: log.id,
        createdAt: log.createdAt,
        actorName: log.actor?.name ?? "Sistem",
        actorEmail: log.actor?.email ?? "-",
        action: log.action,
        entityType: log.entityType,
      })),
    [logs]
  );

  const columns = useMemo<DataTableColumnDef<AuditTableRow>[]>(
    () => [
      {
        accessorKey: "createdAt",
        header: "Waktu",
        cell: ({ row }) => (
          <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
            {formatIndonesianDate(row.original.createdAt, {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        ),
      },
      {
        accessorKey: "actorName",
        header: "Aktor",
        cell: ({ row }) => (
          <div>
            <p className="text-sm font-medium text-foreground">
              {row.original.actorName}
            </p>
            <p className="text-xs text-muted-foreground">
              {row.original.actorEmail}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "action",
        header: "Aksi",
        cell: ({ row }) => (
          <Badge variant="outline">{row.original.action}</Badge>
        ),
      },
      {
        accessorKey: "entityType",
        header: "Entitas",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.entityType}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <DataTable
      columns={columns}
      data={rows}
      getRowId={(row) => row.id}
      enableSearch
      searchPlaceholder="Cari aksi, entitas, atau nama aktor..."
      defaultPageSize={15}
      pageSizeOptions={[15, 30, 50, 100]}
      showActionColumn={false}
      emptyTitle="Belum ada catatan audit"
      emptyDescription="Aktivitas perubahan penting akan tampil di sini."
    />
  );
}
