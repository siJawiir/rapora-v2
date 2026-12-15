"use client";

import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import { Scrollable } from "@/components/ui/scrollable";
import type {
  ApplicantFilterCounts,
  ApplicantStatusFilter,
} from "@/features/admissions/hooks/use-applicants-workspace";
import type { AdmissionTrackItem } from "@/features/admissions/types/admission.types";
import { cn } from "@/lib/utils";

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
  const statusTabs: { id: ApplicantStatusFilter; label: string; count: number }[] = [
    { id: "ALL", label: "Semua", count: counts.all },
    { id: "NEEDS_VERIFY", label: "Antrean", count: counts.needsVerify },
    { id: "REVISION_NEEDED", label: "Revisi", count: counts.revisionNeeded },
    { id: "VERIFIED", label: "Terverifikasi", count: counts.verified },
    { id: "ACCEPTED", label: "Diterima", count: counts.accepted },
    { id: "ENROLLED", label: "Jadi Siswa", count: counts.enrolled },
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
      <Scrollable orientation="horizontal" className="w-full">
        <div className="flex items-center gap-1.5">
          {statusTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                onStatusFilterChange(tab.id);
              }}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                statusFilter === tab.id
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
