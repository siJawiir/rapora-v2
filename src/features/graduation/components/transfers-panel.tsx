"use client";

import { UserMinus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import { Scrollable } from "@/components/ui/scrollable";
import { TransferHistoryCard } from "@/features/graduation/components/transfer-history-card";
import { TransferInDialog } from "@/features/graduation/components/transfer-in-dialog";
import { TransferOutDialog } from "@/features/graduation/components/transfer-out-dialog";
import {
  useTransfersWorkspace,
  type TransferDirectionFilter,
} from "@/features/graduation/hooks/use-transfers-workspace";
import type {
  ActiveStudentOption,
  ClassGroupOption,
  TransferRowItem,
} from "@/features/graduation/types/graduation.types";
import { cn } from "@/lib/utils";

interface TransfersPanelProps {
  transfers: TransferRowItem[];
  activeStudents: ActiveStudentOption[];
  allClasses: ClassGroupOption[];
  canManage: boolean;
}

export function TransfersPanel({
  transfers,
  activeStudents,
  allClasses,
  canManage,
}: TransfersPanelProps): React.JSX.Element {
  const {
    directionFilter,
    setDirectionFilter,
    counts,
    pagination,
    transferOutOpen,
    setTransferOutOpen,
    transferInOpen,
    setTransferInOpen,
  } = useTransfersWorkspace(transfers);

  const filterTabs: { id: TransferDirectionFilter; label: string; count: number }[] = [
    { id: "ALL", label: "Semua", count: counts.all },
    { id: "OUT", label: "Mutasi Keluar", count: counts.out },
    { id: "IN", label: "Mutasi Masuk", count: counts.in },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <Scrollable orientation="horizontal" className="w-full lg:w-auto">
          <div className="flex items-center gap-1.5">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setDirectionFilter(tab.id);
                }}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  directionFilter === tab.id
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

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <ListSearchInput
            value={pagination.search}
            onChange={pagination.setSearch}
            placeholder="Cari nama, sekolah, atau no. surat..."
            totalCount={pagination.totalItems}
          />
          {canManage && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={activeStudents.length === 0}
                onClick={() => {
                  setTransferOutOpen(true);
                }}
                className="flex-1 gap-1.5 text-xs sm:flex-none"
              >
                <UserMinus className="size-3.5" />
                <span>Mutasi Keluar</span>
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setTransferInOpen(true);
                }}
                className="flex-1 gap-1.5 text-xs sm:flex-none"
              >
                <UserPlus className="size-3.5" />
                <span>Mutasi Masuk</span>
              </Button>
            </div>
          )}
        </div>
      </div>

      <TransferHistoryCard
        pagination={pagination}
        totalTransfersCount={transfers.length}
      />

      <TransferOutDialog
        open={transferOutOpen}
        onOpenChange={setTransferOutOpen}
        activeStudents={activeStudents}
      />

      <TransferInDialog
        open={transferInOpen}
        onOpenChange={setTransferInOpen}
        allClasses={allClasses}
      />
    </div>
  );
}
