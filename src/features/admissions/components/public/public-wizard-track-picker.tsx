"use client";

import { CheckCircle2 } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import { Card } from "@/components/ui/card";
import type { PublicSpmbWizardFormValues } from "@/features/admissions/schemas/admission-form.schemas";
import type { PublicSpmbPeriodOption } from "@/features/admissions/types/admission.types";
import { cn } from "@/lib/utils";

interface PublicWizardTrackPickerProps {
  period: PublicSpmbPeriodOption;
}

export function PublicWizardTrackPicker({
  period,
}: PublicWizardTrackPickerProps): React.JSX.Element {
  const { control } = useFormContext<PublicSpmbWizardFormValues>();

  return (
    <Card padding="none" className="space-y-3 p-4 sm:p-5">
      <div>
        <h2 className="text-sm font-bold text-foreground">Pilih Jalur Pendaftaran *</h2>
        <p className="text-xs text-muted-foreground">
          Sesuaikan dengan ketentuan gelombang {period.name}.
        </p>
      </div>

      <Controller
        control={control}
        name="trackId"
        render={({ field }) => (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {period.tracks.map((track) => {
              const active = field.value === track.id;
              const remaining = Math.max(0, track.quotaCount - track.submittedCount);
              return (
                <button
                  key={track.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    field.onChange(track.id);
                  }}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-[18px] border px-4 py-3 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-primary/20",
                    active
                      ? "border-primary bg-primary/8 shadow-2xs"
                      : "border-border bg-muted/20 hover:border-primary/40 hover:bg-muted/40"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-foreground">{track.name}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                      Kuota {track.quotaCount} · Sisa {remaining} kursi
                    </p>
                  </div>
                  <div
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full border",
                      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"
                    )}
                  >
                    {active ? <CheckCircle2 className="size-3.5" /> : null}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      />
    </Card>
  );
}
