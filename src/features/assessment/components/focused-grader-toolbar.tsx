"use client";

import { ClipboardPaste, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FilterChipGroup,
  type FilterChipOption,
} from "@/components/ui/filter-chip-group";
import { SearchInput } from "@/components/ui/search-input";
import { FocusedQuickFillBar } from "@/features/assessment/components/focused-quick-fill-bar";
import type { AssessmentStats } from "@/features/assessment/utils/assessment-ux-helpers";

export type FocusedFilterMode = "all" | "ungraded" | "remedial";

interface FocusedGraderToolbarProps {
  search: string;
  filterMode: FocusedFilterMode;
  stats: AssessmentStats;
  maxScore: number;
  isQualitative: boolean;
  canWrite: boolean;
  fillOpen: boolean;
  onSearchChange: (val: string) => void;
  onFilterModeChange: (mode: FocusedFilterMode) => void;
  onToggleFill: () => void;
  onOpenPaste: () => void;
  onApplyPaudDefault: () => void;
  onApplySameScore: (score: number, onlyEmpty: boolean) => void;
}

export function FocusedGraderToolbar({
  search,
  filterMode,
  stats,
  maxScore,
  isQualitative,
  canWrite,
  fillOpen,
  onSearchChange,
  onFilterModeChange,
  onToggleFill,
  onOpenPaste,
  onApplyPaudDefault,
  onApplySameScore,
}: FocusedGraderToolbarProps): React.JSX.Element {
  const filterTabs: FilterChipOption<FocusedFilterMode>[] = [
    { value: "all", label: "Semua", count: stats.totalCount },
    {
      value: "ungraded",
      label: "Belum",
      count: stats.totalCount - stats.gradedCount,
    },
    ...(isQualitative
      ? []
      : [
          {
            value: "remedial" as const,
            label: "Remedial",
            count: stats.belowKktpCount,
          },
        ]),
  ];

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            size="sm"
            value={search}
            onChange={onSearchChange}
            placeholder="Cari siswa..."
            className="w-full sm:w-52"
          />
          <FilterChipGroup
            size="md"
            options={filterTabs}
            value={filterMode}
            onValueChange={onFilterModeChange}
            ariaLabel="Filter status penilaian siswa"
          />
        </div>

        {canWrite ? (
          <div className="flex flex-wrap items-center gap-2">
            {isQualitative ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onApplyPaudDefault}
              >
                <Sparkles className="size-3.5" />
                <span>Isi Kosong: BSH</span>
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onOpenPaste}
                >
                  <ClipboardPaste className="size-3.5" />
                  <span>Tempel Excel</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onToggleFill}
                >
                  <Wand2 className="size-3.5" />
                  <span>Isi Sama</span>
                </Button>
              </>
            )}
          </div>
        ) : null}
      </div>

      {fillOpen && canWrite && !isQualitative ? (
        <FocusedQuickFillBar maxScore={maxScore} onApply={onApplySameScore} />
      ) : null}
    </div>
  );
}

