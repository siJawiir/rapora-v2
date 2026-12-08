"use client";

import { ClipboardPaste, Search, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FocusedQuickFillBar } from "@/features/assessment/components/focused-quick-fill-bar";
import type { AssessmentStats } from "@/features/assessment/utils/assessment-ux-helpers";
import { cn } from "@/lib/utils";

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
  const filterTabs: { id: FocusedFilterMode; label: string }[] = [
    { id: "all", label: `Semua (${stats.totalCount})` },
    { id: "ungraded", label: `Belum (${stats.totalCount - stats.gradedCount})` },
    ...(isQualitative
      ? []
      : [{ id: "remedial" as const, label: `Remedial (${stats.belowKktpCount})` }]),
  ];

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-52">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => { onSearchChange(e.target.value); }}
              placeholder="Cari siswa..."
              className="h-9 pl-8 text-xs sm:h-8"
            />
          </div>
          <div className="inline-flex rounded-lg border border-border bg-muted/30 p-0.5 text-xs">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => { onFilterModeChange(tab.id); }}
                className={cn(
                  "rounded-md px-2.5 py-1.5 font-medium transition-colors sm:py-1",
                  filterMode === tab.id
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {canWrite ? (
          <div className="flex flex-wrap items-center gap-2">
            {isQualitative ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onApplyPaudDefault}
                className="h-9 sm:h-8"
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
                  className="h-9 sm:h-8"
                >
                  <ClipboardPaste className="size-3.5" />
                  <span>Tempel Excel</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onToggleFill}
                  className="h-9 sm:h-8"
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

