"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import { executeRolloverAction } from "@/features/graduation/actions/rollover.actions";
import { RolloverStepFields } from "@/features/graduation/components/rollover-step-fields";
import {
  RolloverStepperHeader,
  type RolloverStepNumber,
} from "@/features/graduation/components/rollover-stepper-header";
import { useGraduationAction } from "@/features/graduation/hooks/use-graduation-action";
import {
  rolloverFormSchema,
  type RolloverFormValues,
} from "@/features/graduation/schemas/graduation-form.schemas";
import type { RolloverPreviewData } from "@/features/graduation/types/graduation.types";

interface RolloverWizardPanelProps {
  preview: RolloverPreviewData;
  canExecute: boolean;
}

export function RolloverWizardPanel({
  preview,
  canExecute,
}: RolloverWizardPanelProps): React.JSX.Element {
  const { isKeyPending, run } = useGraduationAction();
  const [step, setStep] = useState<RolloverStepNumber>(1);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const methods = useForm<RolloverFormValues>({
    resolver: zodResolver(rolloverFormSchema),
    defaultValues: {
      newYearName: preview.suggestedNewYearName,
      startYear: preview.suggestedStartYear,
      endYear: preview.suggestedEndYear,
      copyClassGroups: true,
      copyTeachingAssignments: true,
      enrollPromotedStudents: true,
      activateNewYear: false,
    },
  });

  const watched = useWatch({ control: methods.control });
  const targetYearName = watched.newYearName ?? preview.suggestedNewYearName;

  async function handleNextStep(): Promise<void> {
    if (step === 1) {
      const valid = await methods.trigger(["newYearName", "startYear", "endYear"]);
      if (!valid) return;
      setStep(2);
      return;
    }
    if (step === 2) {
      setStep(3);
    }
  }

  function handleExecuteConfirmed(formValues: RolloverFormValues): void {
    if (!preview.sourceYear) return;
    const sourceAcademicYearId = preview.sourceYear.id;
    run(
      "rollover-execute",
      () =>
        executeRolloverAction({
          sourceAcademicYearId,
          ...formValues,
        }),
      {
        successMessage: (data) =>
          `Rollover berhasil! ${data.createdClassGroups} rombel & ${data.enrolledStudents} penempatan siswa disiapkan.`,
        errorFallback: "Gagal menjalankan rollover tahun ajaran.",
        onSuccess: () => {
          setConfirmOpen(false);
        },
      }
    );
  }

  const activeFlags: string[] = [
    watched.copyClassGroups ? "Salin Master Rombel" : "",
    watched.copyTeachingAssignments ? "Salin Penugasan Guru" : "",
    watched.enrollPromotedStudents ? "Tempatkan Siswa Kenaikan Final" : "",
    watched.activateNewYear ? "Aktifkan Tahun Baru Langsung" : "",
  ].filter(Boolean);

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="space-y-1">
        <h2 className="text-sm font-bold text-foreground sm:text-base">
          Wizard Rollover Tahun Ajaran Baru
        </h2>
        <p className="text-xs text-muted-foreground">
          Siapkan tahun ajaran baru, struktur rombel, dan penempatan siswa secara terpandu.
        </p>
      </div>

      <RolloverStepperHeader currentStep={step} onStepChange={setStep} />

      <FormProvider {...methods}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (step === 3) {
              void methods.handleSubmit(() => {
                setConfirmOpen(true);
              })(e);
            }
          }}
          className="space-y-4"
        >
          <RolloverStepFields
            step={step}
            preview={preview}
            targetYearName={targetYearName}
            activeFlags={activeFlags}
          />

          <div className="flex flex-col-reverse gap-2 border-t border-border/80 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="outline"
              disabled={step === 1}
              onClick={() => {
                setStep(step === 3 ? 2 : 1);
              }}
              className="gap-1.5"
            >
              <ArrowLeft className="size-4" />
              <span>Kembali</span>
            </Button>

            {step < 3 ? (
              <Button
                type="button"
                onClick={() => void handleNextStep()}
                className="gap-1.5"
              >
                <span>Lanjut</span>
                <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={!canExecute || !preview.sourceYear || isKeyPending("rollover-execute")}
                className="gap-1.5"
              >
                <Play className="size-4" />
                <span>Jalankan Rollover</span>
              </Button>
            )}
          </div>
        </form>
      </FormProvider>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Konfirmasi Eksekusi Rollover"
        description={`Sistem akan membuat Tahun Ajaran ${targetYearName} berdasarkan data ${preview.sourceYear?.name ?? "aktif"}. Pastikan data kenaikan kelas sudah final.`}
        confirmLabel="Ya, Jalankan Rollover"
        isLoading={isKeyPending("rollover-execute")}
        onConfirm={() => {
          void methods.handleSubmit(handleExecuteConfirmed)();
        }}
      />
    </div>
  );
}
