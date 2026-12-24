"use client";

import {
  FilterChipGroup,
  type FilterChipOption,
} from "@/components/ui/filter-chip-group";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import type {
  ApplicantFilterCounts,
  ApplicantStatusFilter,
} from "@/features/admissions/hooks/use-applicants-workspace";
import type { AdmissionTrackItem } from "@/features/admissions/types/admission.types";

interface ApplicantsFilterBarProps {
  statusFilter: ApplicantStatusFilter;
  onStatusFilterChange: (next: ApplicantStatusFilter) => void;
  trackFilter: string;
  onTrackFilterChange: (trackId: string) => void;
  counts: ApplicantFilterCounts;
  tracks: AdmissionTrackItem[];
  search: string;
  onSearchChange: (value: string) => void;
  totalItems: number;
}

export function ApplicantsFilterBar({
  statusFilter,
  onStatusFilterChange,
  trackFilter,
  onTrackFilterChange,
  counts,
  tracks,
  search,
  onSearchChange,
  totalItems,
}: ApplicantsFilterBarProps): React.JSX.Element {
  const statusTabs: FilterChipOption<ApplicantStatusFilter>[] = [
    { value: "ALL", label: "Semua", count: counts.all },
    { value: "NEEDS_VERIFY", label: "Antrean", count: counts.needsVerify },
    { value: "REVISION_NEEDED", label: "Revisi", count: counts.revisionNeeded },
    { value: "VERIFIED", label: "Terverifikasi", count: counts.verified },
    { value: "ACCEPTED", label: "Diterima", count: counts.accepted },
    { value: "ENROLLED", label: "Jadi Siswa", count: counts.enrolled },
  ];

  const trackOptions: OptionItem[] = [
    { value: "ALL", label: "Semua Jalur" },
    ...tracks.map((t) => ({
      value: t.id,
      label: t.name,
      description: `${t.filledCount}/${t.quotaCount} pendaftar`,
    })),
  ];

  return (
    <div className="flex flex-col gap-3 border-b border-border/70 p-3.5">
      <FilterChipGroup
        options={statusTabs}
        value={statusFilter}
        onValueChange={onStatusFilterChange}
        ariaLabel="Filter status pendaftar"
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:w-56">
          <InputOption
            size="sm"
            searchable={false}
            value={trackFilter}
            options={trackOptions}
            onValueChange={(val) => {
              onTrackFilterChange(val || "ALL");
            }}
          />
        </div>
        <ListSearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Cari nama, no. reg, atau wali..."
          totalCount={totalItems}
        />
      </div>
    </div>
  );
}
