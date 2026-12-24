"use client";

import { LayoutGrid, List, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FilterChipGroup,
  type FilterChipOption,
} from "@/components/ui/filter-chip-group";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import {
  SegmentedControl,
  type SegmentedOption,
} from "@/components/ui/segmented-control";

interface ClassesToolbarProps {
  hasClasses: boolean;
  canManage: boolean;
  gradeLevels: { id: string; name: string }[];
  selectedGradeId: string;
  onSelectGrade: (gradeId: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  viewMode: "grid" | "table";
  onViewModeChange: (mode: "grid" | "table") => void;
  onOpenNew: () => void;
}

const VIEW_MODE_OPTIONS: readonly SegmentedOption<"grid" | "table">[] = [
  { value: "grid", label: "Kartu", icon: LayoutGrid, title: "Tampilan Kartu" },
  { value: "table", label: "Tabel", icon: List, title: "Tampilan Tabel" },
];

export function ClassesToolbar({
  hasClasses,
  canManage,
  gradeLevels,
  selectedGradeId,
  onSelectGrade,
  search,
  onSearchChange,
  viewMode,
  onViewModeChange,
  onOpenNew,
}: ClassesToolbarProps): React.JSX.Element | null {
  if (!hasClasses && !canManage) return null;

  const gradeOptions: FilterChipOption<string>[] = [
    { value: "ALL", label: "Semua" },
    ...gradeLevels.map((gl) => ({ value: gl.id, label: gl.name })),
  ];

  return (
    <div className="flex flex-col gap-3 rounded-[28px] border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {gradeLevels.length > 1 && (
          <FilterChipGroup
            size="md"
            options={gradeOptions}
            value={selectedGradeId}
            onValueChange={onSelectGrade}
            ariaLabel="Filter tingkat rombel"
          />
        )}

        {hasClasses && (
          <ListSearchInput
            value={search}
            onChange={onSearchChange}
            placeholder="Cari rombel atau wali kelas..."
          />
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
        {hasClasses && (
          <SegmentedControl
            size="sm"
            options={VIEW_MODE_OPTIONS}
            value={viewMode}
            onValueChange={onViewModeChange}
            ariaLabel="Mode tampilan rombel"
          />
        )}

        {canManage && (
          <Button size="sm" onClick={onOpenNew}>
            <Plus />
            <span>Buat Rombel</span>
          </Button>
        )}
      </div>
    </div>
  );
}
