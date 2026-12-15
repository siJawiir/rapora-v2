"use client";

import { ArrowDownLeft, ArrowUpRight, Printer } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import type { TransferRowItem } from "@/features/graduation/types/graduation.types";
import type { UseClientPaginationResult } from "@/hooks/use-client-pagination";
import { cn } from "@/lib/utils";

interface TransferHistoryCardProps {
  pagination: UseClientPaginationResult<TransferRowItem>;
  totalTransfersCount: number;
}

export function TransferHistoryCard({
  pagination,
  totalTransfersCount,
}: TransferHistoryCardProps): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {pagination.paginatedItems.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          {totalTransfersCount === 0
            ? "Belum ada catatan mutasi masuk maupun mutasi keluar siswa."
            : "Tidak ada data mutasi yang sesuai dengan pencarian atau filter."}
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {pagination.paginatedItems.map((tr) => {
            const isOut = tr.direction === "OUT";
            return (
              <div
                key={tr.id}
                className="flex flex-col gap-2.5 px-3.5 py-3 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full",
                      isOut
                        ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                        : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    )}
                  >
                    {isOut ? (
                      <ArrowUpRight className="size-4" />
                    ) : (
                      <ArrowDownLeft className="size-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {tr.studentName}
                      </span>
                      <StatusBadge
                        label={isOut ? "Mutasi Keluar" : "Mutasi Masuk"}
                        variant={isOut ? "warning" : "success"}
                        className="text-[11px]"
                      />
                      {tr.letterNumber && (
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {tr.letterNumber}
                        </Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      <span className="tabular-nums">{tr.date}</span> ·{" "}
                      {isOut ? "Ke" : "Dari"}{" "}
                      <span className="font-medium text-foreground/80">
                        {tr.otherSchool}
                      </span>
                      {tr.nis ? ` · NIS ${tr.nis}` : ""}
                      {tr.reason ? ` · ${tr.reason}` : ""}
                    </p>
                  </div>
                </div>

                {isOut && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 shrink-0 gap-1.5 self-start px-2.5 text-xs sm:self-center"
                    render={<Link href={`/app/graduation/transfers/${tr.id}/print`} />}
                  >
                    <Printer className="size-3.5" />
                    <span>Surat Pindah</span>
                  </Button>
                )}
              </div>
            );
          })}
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
