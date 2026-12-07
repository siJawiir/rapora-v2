"use client";

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardHeader } from "@/components/ui/card";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import { cn } from "@/lib/utils";

export type AssignmentStatusFilter = "ALL" | "ASSIGNED" | "UNASSIGNED";

const STATUS_FILTERS: { key: AssignmentStatusFilter; label: string }[] = [
  { key: "ALL", label: "Semua" },
  { key: "ASSIGNED", label: "Sudah Ada Guru" },
  { key: "UNASSIGNED", label: "Belum Diatur" },
];

interface ClassAssignmentsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  totalItems: number;
  statusFilter: AssignmentStatusFilter;
  onStatusFilterChange: (value: AssignmentStatusFilter) => void;
  canManage: boolean;
  homeroomStaffName: string | null;
  defaultHomeroomCount: number;
  disabled: boolean;
  onOpenHomeroomConfirm: () => void;
}

export function ClassAssignmentsToolbar({
  search,
  onSearchChange,
  totalItems,
  statusFilter,
  onStatusFilterChange,
  canManage,
  homeroomStaffName,
  defaultHomeroomCount,
  disabled,
  onOpenHomeroomConfirm,
}: ClassAssignmentsToolbarProps): React.JSX.Element {
  return (
    <CardHeader className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <ListSearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Cari mapel, kode, atau nama guru..."
          totalCount={totalItems}
        />
        <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-0.5">
          {STATUS_FILTERS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => {
                onStatusFilterChange(opt.key);
              }}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                statusFilter === opt.key
                  ? "bg-background text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {canManage && homeroomStaffName && defaultHomeroomCount > 0 && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled}
          onClick={onOpenHomeroomConfirm}
        >
          <Sparkles className="size-3.5 text-primary" />
          <span>Tugaskan Mapel Default ke Wali ({defaultHomeroomCount})</span>
        </Button>
      )}
    </CardHeader>
  );
}
