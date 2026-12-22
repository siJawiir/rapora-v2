"use client";

import { WizardStepper, type WizardStepItem } from "@/components/ui/wizard-stepper";

export type RolloverStepNumber = 1 | 2 | 3;

interface RolloverStepperHeaderProps {
  currentStep: RolloverStepNumber;
  onStepChange: (step: RolloverStepNumber) => void;
}

const STEPS: readonly WizardStepItem[] = [
  { key: "year", label: "Tahun Ajaran Baru", description: "Nama & rentang tahun" },
  { key: "copy", label: "Opsi Salin Data", description: "Rombel, guru & siswa" },
  { key: "preview", label: "Pratinjau & Jalankan", description: "Cek kesiapan & eksekusi" },
];

export function RolloverStepperHeader({
  currentStep,
  onStepChange,
}: RolloverStepperHeaderProps): React.JSX.Element {
  return (
    <WizardStepper
      steps={STEPS}
      currentIndex={currentStep - 1}
      onStepClick={(idx) => {
        if (idx === 0) onStepChange(1);
        else if (idx === 1) onStepChange(2);
        else if (idx === 2) onStepChange(3);
      }}
    />
  );
}
