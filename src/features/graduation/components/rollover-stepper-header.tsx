"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type RolloverStepNumber = 1 | 2 | 3;

interface RolloverStepperHeaderProps {
  currentStep: RolloverStepNumber;
  onStepChange: (step: RolloverStepNumber) => void;
}

const STEPS: { step: RolloverStepNumber; title: string; subtitle: string }[] = [
  { step: 1, title: "Tahun Ajaran Baru", subtitle: "Nama & rentang tahun" },
  { step: 2, title: "Opsi Salin Data", subtitle: "Rombel, guru & siswa" },
  { step: 3, title: "Pratinjau & Jalankan", subtitle: "Cek kesiapan & eksekusi" },
];

export function RolloverStepperHeader({
  currentStep,
  onStepChange,
}: RolloverStepperHeaderProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {STEPS.map((item) => {
        const isDone = item.step < currentStep;
        const isCurrent = item.step === currentStep;
        const canJump = item.step <= currentStep;

        return (
          <button
            key={item.step}
            type="button"
            disabled={!canJump}
            onClick={() => {
              if (canJump) onStepChange(item.step);
            }}
            className={cn(
              "flex items-center gap-3 rounded-xl border p-3 text-left transition-all",
              isCurrent && "border-primary/50 bg-primary/8 shadow-2xs",
              isDone && "border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10",
              !isCurrent && !isDone && "border-border bg-muted/20 opacity-65"
            )}
          >
            <div
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                isCurrent && "bg-primary text-primary-foreground",
                isDone && "bg-emerald-600 text-white",
                !isCurrent && !isDone && "bg-muted text-muted-foreground"
              )}
            >
              {isDone ? <Check className="size-3.5" /> : item.step}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-foreground">
                {item.title}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {item.subtitle}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
