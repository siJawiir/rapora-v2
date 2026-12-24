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
import type { LatLngPoint } from "@/lib/google-maps-url";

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
    handleSetCoordinates,
    handleClearCoordinates,
    handleNextStep,
    handleSubmitFinal,
  } = usePublicSpmbWizard({ schoolSlug: school.slug, period });

  const schoolLocation: (LatLngPoint & { name: string }) | null =
    school.latitude !== null && school.longitude !== null
      ? { lat: school.latitude, lng: school.longitude, name: school.name }
      : null;

  return (
    <div className="min-h-screen bg-muted/20 pb-28 sm:pb-10">
      <PublicSpmbHeader school={school} backHref={`/spmb/${school.slug}`} />

      <main className="mx-auto max-w-3xl space-y-4 px-4 py-4 sm:py-6">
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
              <PublicWizardStepper currentStep={step} onStepClick={setStep} />

              {step === 1 ? (
                <PublicWizardStepBio schoolLevel={school.level} period={period} />
              ) : null}
              {step === 2 ? (
                <PublicWizardStepGuardian
                  schoolLocation={schoolLocation}
                  locatingGps={locatingGps}
                  onDetectLocation={handleDetectLocation}
                  onSetCoordinates={handleSetCoordinates}
                  onClearCoordinates={handleClearCoordinates}
                />
              ) : null}
              {step === 3 ? (
                <PublicWizardStepDocs
                  rules={period.requiredDocuments}
                  uploadedDocs={uploadedDocs}
                  uploadingDocType={uploadingDocType}
                  onUploadFile={handleUploadFile}
                />
              ) : null}
              {step === 4 ? (
                <PublicWizardStepReview
                  period={period}
                  schoolLocation={schoolLocation}
                  uploadedDocs={uploadedDocs}
                  onJumpStep={setStep}
                />
              ) : null}

              <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border/80 bg-card/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:static sm:rounded-[24px] sm:border sm:p-4">
                <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={step === 1}
                    onClick={() => {
                      const prev = Math.max(1, step - 1) as 1 | 2 | 3;
                      setStep(prev);
                    }}
                    className="h-11 gap-1.5 px-4 sm:h-10"
                  >
                    <ArrowLeft className="size-4" />
                    <span>Kembali</span>
                  </Button>

                  {step < 4 ? (
                    <Button
                      type="button"
                      onClick={() => void handleNextStep()}
                      className="h-11 flex-1 gap-1.5 sm:h-10 sm:flex-none sm:px-6"
                    >
                      <span>Lanjut</span>
                      <ArrowRight className="size-4" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="h-11 flex-1 gap-1.5 sm:h-10 sm:flex-none sm:px-6"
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
