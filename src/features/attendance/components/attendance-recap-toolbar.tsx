"use client";

import { InputOption } from "@/components/ui/input-option";
import { SearchInput } from "@/components/ui/search-input";
import type { AttendanceMonthOption } from "@/features/attendance/types/attendance.types";

interface AttendanceRecapToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  totalFiltered: number;
  monthKey: string;
  monthOptions: AttendanceMonthOption[];
  onMonthChange: (nextMonthKey: string) => void;
}

export function AttendanceRecapToolbar({
  search,
  onSearchChange,
  totalFiltered,
  monthKey,
  monthOptions,
  onMonthChange,
}: AttendanceRecapToolbarProps): React.JSX.Element {
  return (
    <div className="mb-3 flex flex-col gap-2.5 rounded-[24px] border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between sm:rounded-[28px]">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <SearchInput
          size="sm"
          value={search}
          onChange={onSearchChange}
          placeholder="Cari nama atau NIS siswa..."
          className="min-w-0 flex-1 sm:max-w-xs"
        />
        <span className="hidden h-9 shrink-0 items-center rounded-full border border-border bg-muted/40 px-3 text-xs font-semibold text-muted-foreground tabular-nums sm:inline-flex">
          Total: {totalFiltered}
        </span>
      </div>
      <div className="w-full sm:w-60">
        <InputOption
          value={monthKey}
          onValueChange={onMonthChange}
          options={monthOptions}
          clearable={false}
          searchable={false}
          size="sm"
        />
      </div>
    </div>
  );
}
