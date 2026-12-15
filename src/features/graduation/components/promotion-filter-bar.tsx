"use client";

import { ListSearchInput } from "@/components/ui/pagination-bar";
import { Scrollable } from "@/components/ui/scrollable";
import type {
  PromotionFilter,
  PromotionFilterCounts,
} from "@/features/graduation/hooks/use-promotion-workspace";
import { cn } from "@/lib/utils";

interface PromotionFilterBarProps {
  filter: PromotionFilter;
  onFilterChange: (next: PromotionFilter) => void;
  counts: PromotionFilterCounts;
  search: string;
  onSearchChange: (value: string) => void;
  totalItems: number;
}

export function PromotionFilterBar({
  filter,
  onFilterChange,
  counts,
  search,
  onSearchChange,
  totalItems,
}: PromotionFilterBarProps): React.JSX.Element {
  const filterTabs: { id: PromotionFilter; label: string; count: number }[] = [
    { id: "ALL", label: "Semua", count: counts.all },
    { id: "NEEDS_DISCUSSION", label: "Perlu Pembahasan", count: counts.needsDiscussion },
    { id: "PENDING", label: "Belum Final", count: counts.pending },
    { id: "FINALIZED", label: "Final", count: counts.finalized },
  ];

  return (
    <div className="flex flex-col gap-3 border-b border-border/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <Scrollable orientation="horizontal" className="w-full sm:w-auto">
        <div className="flex items-center gap-1.5">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                onFilterChange(tab.id);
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
        value={search}
        onChange={onSearchChange}
        placeholder="Cari nama atau NIS..."
        totalCount={totalItems}
      />
    </div>
  );
}
