"use client";

import { Badge } from "@/components/ui/badge";
import { ListSearchInput, PaginationBar } from "@/components/ui/pagination-bar";
import type { AiGenerationLogItem } from "@/features/settings/repositories/ai-settings.repository";
import { useClientPagination } from "@/hooks/use-client-pagination";

interface AiLogsCardProps {
  logs: AiGenerationLogItem[];
}

export function AiLogsCard({ logs }: AiLogsCardProps): React.JSX.Element {
  const pagination = useClientPagination(logs, {
    defaultPageSize: 10,
    searchFilter: (item, q) =>
      item.feature.toLowerCase().includes(q) || item.userName.toLowerCase().includes(q),
  });

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border/80 bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-bold text-foreground">Riwayat Aktivitas AI Terbaru</h3>
          <p className="text-xs text-muted-foreground">
            Log pemakaian fitur AI (tanpa menyimpan PII mentah).
          </p>
        </div>
        <ListSearchInput
          value={pagination.search}
          onChange={pagination.setSearch}
          placeholder="Cari fitur atau pengguna..."
          totalCount={pagination.totalItems}
        />
      </div>

      {pagination.paginatedItems.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          Belum ada aktivitas AI tercatat.
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {pagination.paginatedItems.map((log) => (
            <div
              key={log.id}
              className="flex flex-col gap-1.5 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="font-mono text-[10px]">
                  {log.feature}
                </Badge>
                <span className="font-medium text-foreground">{log.userName}</span>
                <span className="text-muted-foreground">· {log.model}</span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-muted-foreground tabular-nums">
                <span>{log.tokensTotal} tok</span>
                <span>{log.latencyMs} ms</span>
                <span>{log.createdAt}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <PaginationBar
        currentPage={pagination.page}
        pageSize={pagination.pageSize}
        totalItems={pagination.totalItems}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
