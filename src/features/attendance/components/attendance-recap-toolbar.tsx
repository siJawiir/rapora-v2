"use client";

import { InputOption } from "@/components/ui/input-option";
import { ListSearchInput } from "@/components/ui/pagination-bar";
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
    <div className="mb-3 flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
      <ListSearchInput
        value={search}
        onChange={onSearchChange}
        placeholder="Cari nama atau NIS siswa..."
        totalCount={totalFiltered}
      />
      <div className="w-full sm:w-64">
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
