"use client";

import { RefreshCw, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ListSearchInput, PaginationBar } from "@/components/ui/pagination-bar";
import { Scrollable } from "@/components/ui/scrollable";
import { scanEwsInsightsAction } from "@/features/analytics/actions/analytics.actions";
import { EwsDetailDialog } from "@/features/analytics/components/ews-detail-dialog";
import { EwsInsightRow } from "@/features/analytics/components/ews-insight-row";
import { useAnalyticsAction } from "@/features/analytics/hooks/use-analytics-action";
import {
  useEwsFeed,
  type EwsFeedFilter,
} from "@/features/analytics/hooks/use-ews-feed";
import type { EwsInsightItem } from "@/features/analytics/types/analytics.types";
import { cn } from "@/lib/utils";

interface EwsPanelProps {
  insights: EwsInsightItem[];
  selectedClassId: string;
}

export function EwsPanel({
  insights,
  selectedClassId,
}: EwsPanelProps): React.JSX.Element {
  const { isKeyPending, run } = useAnalyticsAction();
  const [confirmScanOpen, setConfirmScanOpen] = useState(false);
  const {
    filter,
    setFilter,
    counts,
    pagination,
    selectedInsight,
    setSelectedInsightId,
  } = useEwsFeed(insights);

  const filterTabs: { id: EwsFeedFilter; label: string; count: number }[] = [
    { id: "ALL", label: "Semua", count: counts.all },
    { id: "HIGH", label: "Risiko Tinggi", count: counts.high },
    { id: "MEDIUM", label: "Perlu Pantauan", count: counts.medium },
    { id: "OPEN", label: "Terbuka", count: counts.open },
    { id: "RESOLVED", label: "Selesai", count: counts.resolved },
  ];

  function handleRunScan(): void {
    run(
      "scan-ews",
      () =>
        scanEwsInsightsAction({
          classGroupId: selectedClassId !== "ALL" ? selectedClassId : undefined,
        }),
      {
        successMessage: (res) =>
          `Pemindaian EWS selesai (${res.scannedCount} siswa dicek, ${res.flaggedCount} butuh perhatian).`,
        errorFallback: "Gagal menjalankan pemindaian EWS.",
        onSuccess: () => {
          setConfirmScanOpen(false);
        },
      }
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border/80 bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
            <ShieldAlert className="size-4 text-amber-600" />
            <span>Early Warning System (Internal Staf)</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Evaluasi otomatis kehadiran 30 hari, capaian BB/KKTP, dan catatan perilaku siswa.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          disabled={isKeyPending("scan-ews")}
          onClick={() => {
            setConfirmScanOpen(true);
          }}
          className="gap-1.5 text-xs"
        >
          <RefreshCw className={cn("size-3.5", isKeyPending("scan-ews") && "animate-spin")} />
          <span>Pindai Ulang EWS</span>
        </Button>
      </div>

      <div className="flex flex-col gap-3 border-b border-border/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <Scrollable orientation="horizontal" className="w-full sm:w-auto">
          <div className="flex items-center gap-1.5">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                }}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  filter === tab.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                <span>{tab.label}</span>
                <span className="text-[10px] opacity-80 tabular-nums">{tab.count}</span>
              </button>
            ))}
          </div>
        </Scrollable>

        <ListSearchInput
          value={pagination.search}
          onChange={pagination.setSearch}
          placeholder="Cari nama siswa atau kelas..."
          totalCount={pagination.totalItems}
        />
      </div>

      {pagination.paginatedItems.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          {insights.length === 0
            ? "Belum ada siswa yang terdeteksi membutuhkan perhatian khusus. Klik \"Pindai Ulang EWS\" untuk mengevaluasi data terbaru."
            : "Tidak ada catatan EWS yang cocok dengan pencarian atau filter."}
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {pagination.paginatedItems.map((item) => (
            <EwsInsightRow
              key={item.id}
              insight={item}
              onInspect={setSelectedInsightId}
            />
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

      <EwsDetailDialog
        insight={selectedInsight}
        onClose={() => {
          setSelectedInsightId(null);
        }}
      />

      <ConfirmDialog
        open={confirmScanOpen}
        onOpenChange={setConfirmScanOpen}
        title="Pindai Ulang Early Warning System?"
        description="Sistem akan mengevaluasi kehadiran, capaian nilai/predikat, dan catatan perilaku siswa aktif serta memperbarui saran pendampingan."
        confirmLabel="Ya, Pindai Sekarang"
        isLoading={isKeyPending("scan-ews")}
        onConfirm={handleRunScan}
      />
    </div>
  );
}
