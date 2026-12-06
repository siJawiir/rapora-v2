"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  ListSearchInput,
  PaginationBar,
} from "@/components/ui/pagination-bar";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AuditLogWithActor } from "@/features/settings/repositories/settings.repository";
import { useClientPagination } from "@/hooks/use-client-pagination";
import { formatIndonesianDate } from "@/lib/utils";

interface AuditTableCardProps {
  logs: AuditLogWithActor[];
}

export function AuditTableCard({
  logs,
}: AuditTableCardProps): React.JSX.Element {
  const {
    search,
    setSearch,
    page,
    setPage,
    pageSize,
    setPageSize,
    paginatedItems,
    totalItems,
    totalPages,
  } = useClientPagination(logs, {
    defaultPageSize: 15,
    searchFilter: (log, q) =>
      log.action.toLowerCase().includes(q) ||
      log.entityType.toLowerCase().includes(q) ||
      (log.actor?.name.toLowerCase().includes(q) ?? false) ||
      (log.actor?.email.toLowerCase().includes(q) ?? false),
  });

  const emptyMessage =
    logs.length === 0
      ? "Belum ada catatan audit."
      : "Tidak ada catatan audit yang cocok dengan pencarian.";

  return (
    <Card className="overflow-hidden">
      {logs.length > 0 && (
        <div className="border-b border-border bg-card px-4 py-3.5">
          <ListSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari aksi, entitas, atau nama aktor..."
            totalCount={totalItems}
          />
        </div>
      )}
      <Scrollable orientation="horizontal">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Waktu</TableHead>
              <TableHead>Aktor</TableHead>
              <TableHead>Aksi</TableHead>
              <TableHead>Entitas</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedItems.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-10 text-center text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              paginatedItems.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                    {formatIndonesianDate(log.createdAt, {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-medium text-foreground">
                      {log.actor?.name ?? "Sistem"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {log.actor?.email ?? "-"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{log.action}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {log.entityType}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Scrollable>
      <PaginationBar
        currentPage={page}
        pageSize={pageSize}
        totalItems={totalItems}
        totalPages={totalPages}
        pageSizeOptions={[15, 30, 50, 100]}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </Card>
  );
}
