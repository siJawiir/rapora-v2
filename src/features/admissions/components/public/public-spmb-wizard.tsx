"use client";

import { ArrowLeft, ArrowRight, Send } from "lucide-react";
import { FormProvider } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { PublicSpmbHeader } from "@/features/admissions/components/public/public-spmb-header";
import { PublicWizardStepBio } from "@/features/admissions/components/public/public-wizard-step-bio";
import { PublicWizardStepDocs } from "@/features/admissions/components/public/public-wizard-step-docs";
import { PublicWizardStepGuardian } from "@/features/admissions/components/public/public-wizard-step-guardian";
import { PublicWizardStepReview } from "@/features/admissions/components/public/public-wizard-step-review";
import { PublicWizardStepper } from "@/features/admissions/components/public/public-wizard-stepper";
import { PublicWizardSuccess } from "@/features/admissions/components/public/public-wizard-success";
import { usePublicSpmbWizard } from "@/features/admissions/hooks/use-public-spmb-wizard";
import type {
  PublicSpmbPeriodOption,
  PublicSpmbSchoolData,
} from "@/features/admissions/types/admission.types";

interface PublicSpmbWizardProps {
  school: PublicSpmbSchoolData["school"];
  period: PublicSpmbPeriodOption;
}

export function PublicSpmbWizard({
  school,
  period,
}: PublicSpmbWizardProps): React.JSX.Element {
  const {
    methods,
    step,
    setStep,
    uploadedDocs,
    uploadingDocType,
    locatingGps,
    isSubmitting,
    receipt,
    handleUploadFile,
    handleDetectLocation,
    handleNextStep,
    handleSubmitFinal,
  } = usePublicSpmbWizard({ schoolSlug: school.slug, period });

  return (
    <div className="min-h-screen bg-muted/20 pb-24 sm:pb-10">
      <PublicSpmbHeader school={school} backHref={`/spmb/${school.slug}`} />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        {receipt ? (
          <PublicWizardSuccess schoolSlug={school.slug} receipt={receipt} />
        ) : (
          <FormProvider {...methods}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (step === 4) {
                  void methods.handleSubmit(handleSubmitFinal)(e);
                }
              }}
              className="space-y-4"
            >
              <PublicWizardStepper currentStep={step} />

              {step === 1 && (
                <PublicWizardStepBio schoolLevel={school.level} period={period} />
              )}
              {step === 2 && (
                <PublicWizardStepGuardian
                  locatingGps={locatingGps}
                  onDetectLocation={handleDetectLocation}
                />
              )}
              {step === 3 && (
                <PublicWizardStepDocs
                  rules={period.requiredDocuments}
                  uploadedDocs={uploadedDocs}
                  uploadingDocType={uploadingDocType}
                  onUploadFile={handleUploadFile}
                />
              )}
              {step === 4 && (
                <PublicWizardStepReview
                  period={period}
                  uploadedDocs={uploadedDocs}
                  onJumpStep={setStep}
                />
              )}

              <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-sm sm:static sm:rounded-2xl sm:border sm:bg-card sm:p-4">
                <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={step === 1}
                    onClick={() => {
                      const prev = Math.max(1, step - 1) as 1 | 2 | 3;
                      setStep(prev);
                    }}
                    className="gap-1.5"
                  >
                    <ArrowLeft className="size-4" />
                    <span>Kembali</span>
                  </Button>

                  {step < 4 ? (
                    <Button
                      type="button"
                      onClick={() => void handleNextStep()}
                      className="flex-1 gap-1.5 sm:flex-none"
                    >
                      <span>Lanjut</span>
                      <ArrowRight className="size-4" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 gap-1.5 sm:flex-none"
                    >
                      <Send className="size-4" />
                      <span>{isSubmitting ? "Mengirim..." : "Kirim Pendaftaran"}</span>
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </FormProvider>
        )}
      </main>
    </div>
  );
}
