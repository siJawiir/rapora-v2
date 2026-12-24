"use client";

import {
  WizardStepper,
  type WizardStepItem,
} from "@/components/ui/wizard-stepper";
import type { WizardStepNumber } from "@/features/admissions/hooks/use-public-spmb-wizard";

interface PublicWizardStepperProps {
  currentStep: WizardStepNumber;
  onStepClick?: (step: WizardStepNumber) => void;
}

const SPMB_WIZARD_STEPS: readonly WizardStepItem[] = [
  { key: "bio", label: "Jalur & Biodata" },
  { key: "guardian", label: "Lokasi & Wali" },
  { key: "docs", label: "Unggah Berkas" },
  { key: "review", label: "Tinjau & Kirim" },
];

export function PublicWizardStepper({
  currentStep,
  onStepClick,
}: PublicWizardStepperProps): React.JSX.Element {
  return (
    <WizardStepper
      steps={SPMB_WIZARD_STEPS}
      currentIndex={Math.max(0, currentStep - 1)}
      onStepClick={
        onStepClick
          ? (index) => {
              const target = (index + 1) as WizardStepNumber;
              onStepClick(target);
            }
          : undefined
      }
    />
  );
}
