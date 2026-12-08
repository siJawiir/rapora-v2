"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputOption } from "@/components/ui/input-option";
import type { ReportPeriodOption } from "@/features/report-cards/types/report-card.types";

interface ReportCardsToolbarProps {
  periods: ReportPeriodOption[];
  activePeriod: ReportPeriodOption | null;
  canManagePeriod: boolean;
  onSelectPeriod: (id: string) => void;
  onOpenPeriodDialog: () => void;
}

export function ReportCardsToolbar({
  periods,
  activePeriod,
  canManagePeriod,
  onSelectPeriod,
  onOpenPeriodDialog,
}: ReportCardsToolbarProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        {periods.length > 0 ? (
          <div className="w-full sm:w-72">
            <InputOption
              value={activePeriod?.id ?? ""}
              onValueChange={(id) => { if (id) onSelectPeriod(id); }}
              options={periods.map((p) => ({ value: p.id, label: p.name }))}
              clearable={false}
              searchable={false}
              size="sm"
            />
          </div>
        ) : null}

        {activePeriod ? (
          <p className="text-xs text-muted-foreground tabular-nums">
            Pembagian rapor: {activePeriod.issueDate}
          </p>
        ) : null}
      </div>

      {canManagePeriod ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onOpenPeriodDialog}
          className="h-9 sm:h-8"
        >
          <Plus className="size-3.5" />
          <span>Buka Periode Rapor</span>
        </Button>
      ) : null}
    </div>
  );
}
