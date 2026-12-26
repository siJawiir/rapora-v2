"use client";

import {
  FilterChipGroup,
  type FilterChipOption,
} from "@/components/ui/filter-chip-group";
import { SearchInput } from "@/components/ui/search-input";
import {
  SegmentedControl,
  type SegmentedOption,
} from "@/components/ui/segmented-control";

export interface GradeOptionItem {
  id: string;
  name: string;
  order: number;
}

interface TeachingHubToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  totalFiltered: number;
  gradeFilter: string;
  onGradeFilterChange: (id: string) => void;
  gradeOptions: GradeOptionItem[];
  canViewAll: boolean;
  hasStaffProfile: boolean;
  scope: "MINE" | "ALL";
  onScopeChange: (next: "MINE" | "ALL") => void;
  totalSchoolAssignments: number;
}

export function TeachingHubToolbar({
  search,
  onSearchChange,
  totalFiltered,
  gradeFilter,
  onGradeFilterChange,
  gradeOptions,
  canViewAll,
  hasStaffProfile,
  scope,
  onScopeChange,
  totalSchoolAssignments,
}: TeachingHubToolbarProps): React.JSX.Element {
  const gradeChips: FilterChipOption<string>[] = [
    { value: "ALL", label: "Semua Tingkat" },
    ...gradeOptions.map((g) => ({ value: g.id, label: g.name })),
  ];

  const scopeOptions: SegmentedOption<"MINE" | "ALL">[] = [
    { value: "MINE", label: "Saya" },
    { value: "ALL", label: "Sekolah", count: totalSchoolAssignments },
  ];

  return (
    <div className="flex flex-col gap-2.5 rounded-[24px] border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between sm:rounded-[28px]">
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-2 sm:flex-1">
          <SearchInput
            size="sm"
            value={search}
            onChange={onSearchChange}
            placeholder="Cari mapel, rombel, atau guru..."
            className="min-w-0 flex-1 sm:max-w-xs"
          />
          <span className="hidden h-9 shrink-0 items-center rounded-full border border-border bg-muted/40 px-3 text-xs font-semibold text-muted-foreground tabular-nums md:inline-flex">
            Total: {totalFiltered}
          </span>
        </div>

        {gradeOptions.length > 1 && (
          <FilterChipGroup
            size="sm"
            options={gradeChips}
            value={gradeFilter}
            onValueChange={onGradeFilterChange}
            ariaLabel="Filter tingkat kelas"
          />
        )}
      </div>

      {canViewAll && hasStaffProfile && (
        <SegmentedControl
          size="sm"
          options={scopeOptions}
          value={scope}
          onValueChange={onScopeChange}
          ariaLabel="Cakupan penugasan"
          className="self-start sm:self-auto"
        />
      )}
    </div>
  );
}
