"use client";

import type { WizardStepNumber } from "@/features/admissions/hooks/use-public-spmb-wizard";
import { cn } from "@/lib/utils";

interface PublicWizardStepperProps {
  currentStep: WizardStepNumber;
}

const STEP_META: { step: WizardStepNumber; title: string }[] = [
  { step: 1, title: "Jalur & Biodata Anak" },
  { step: 2, title: "Alamat & Orang Tua/Wali" },
  { step: 3, title: "Unggah Berkas Wajib" },
  { step: 4, title: "Tinjau & Kirim" },
];

export function PublicWizardStepper({
  currentStep,
}: PublicWizardStepperProps): React.JSX.Element {
  const activeMeta = STEP_META.find((s) => s.step === currentStep);

  return (
    <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5 shadow-2xs">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-primary">
          Langkah {currentStep} dari 4
        </span>
        <span className="font-semibold text-foreground">
          {activeMeta?.title}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {STEP_META.map((item) => (
          <div
            key={item.step}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              item.step <= currentStep ? "bg-primary" : "bg-muted"
            )}
          />
        ))}
      </div>
    </div>
  );
}
