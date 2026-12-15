"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormSwitch } from "@/components/forms/form-switch";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import type { OptionItem } from "@/components/ui/input-option";
import { convertApplicantAction } from "@/features/admissions/actions/selection.actions";
import { useAdmissionAction } from "@/features/admissions/hooks/use-admission-action";
import {
  convertApplicantFormSchema,
  type ConvertApplicantFormValues,
} from "@/features/admissions/schemas/admission-form.schemas";
import type { ConvertApplicantResult } from "@/features/admissions/services/applicant-conversion.service";
import type {
  AdmissionSelectOption,
  ApplicantRowItem,
} from "@/features/admissions/types/admission.types";

interface ConvertApplicantDialogProps {
  applicant: ApplicantRowItem | null;
  activeClasses: AdmissionSelectOption[];
  onClose: () => void;
}

export function ConvertApplicantDialog({
  applicant,
  activeClasses,
  onClose,
}: ConvertApplicantDialogProps): React.JSX.Element {
  const { isPending, run } = useAdmissionAction();
  const [resultState, setResultState] = useState<{
    applicationId: string;
    data: ConvertApplicantResult;
  } | null>(null);

  const methods = useForm<ConvertApplicantFormValues>({
    resolver: zodResolver(convertApplicantFormSchema),
    defaultValues: { classGroupId: "", nis: "", createGuardianAccount: true },
  });

  useEffect(() => {
    if (!applicant) return;
    methods.reset({ classGroupId: "", nis: "", createGuardianAccount: true });
  }, [applicant, methods]);

  const convertedResult =
    applicant && resultState?.applicationId === applicant.id ? resultState.data : null;

  const classOptions: OptionItem[] = activeClasses.map((cg) => ({
    value: cg.id,
    label: cg.name,
    description: cg.detail,
  }));

  function handleSubmit(values: ConvertApplicantFormValues): void {
    if (!applicant) return;
    const targetId = applicant.id;
    run(
      `convert-${targetId}`,
      () =>
        convertApplicantAction({
          applicationId: targetId,
          classGroupId: values.classGroupId ? values.classGroupId : undefined,
          nis: values.nis ? values.nis : undefined,
          createGuardianAccount: values.createGuardianAccount,
        }),
      {
        successMessage: `${applicant.fullName} resmi menjadi siswa aktif!`,
        errorFallback: "Gagal mengonversi pendaftar menjadi siswa.",
        onSuccess: (res) => {
          setResultState({ applicationId: targetId, data: res });
        },
      }
    );
  }

  return (
    <BaseDialog
      open={Boolean(applicant)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={applicant ? `Konversi ke Siswa · ${applicant.fullName}` : "Konversi ke Siswa"}
      description={
        applicant ? `${applicant.registrationNumber} · Wali: ${applicant.guardian.fullName}` : undefined
      }
      size="md"
    >
      {convertedResult ? (
        <div className="space-y-4 pt-3 text-xs">
          <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold">Siswa Berhasil Dikonversi</p>
              <p>{convertedResult.studentName} sekarang aktif di Data Induk Siswa.</p>
            </div>
          </div>

          {convertedResult.guardianAccountUsername && (
            <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-3.5">
              <p className="font-semibold text-foreground">Kredensial Portal Orang Tua</p>
              <p className="text-muted-foreground">
                Username:{" "}
                <strong className="font-mono text-foreground">
                  {convertedResult.guardianAccountUsername}
                </strong>
                {convertedResult.guardianAccountCreated ? " · Kata Sandi: password123" : ""}
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  const text = convertedResult.guardianAccountCreated
                    ? `Username: ${convertedResult.guardianAccountUsername ?? ""} | Password: password123`
                    : `Username: ${convertedResult.guardianAccountUsername ?? ""}`;
                  void navigator.clipboard.writeText(text);
                  toast.success("Kredensial akun disalin.");
                }}
                className="h-8 gap-1.5 text-xs"
              >
                <Copy className="size-3.5" />
                <span>Salin Info Login</span>
              </Button>
            </div>
          )}

          <div className="flex justify-end">
            <Button type="button" onClick={onClose}>
              Selesai
            </Button>
          </div>
        </div>
      ) : (
        <FormProvider {...methods}>
          <form onSubmit={(e) => void methods.handleSubmit(handleSubmit)(e)} className="space-y-4 pt-3">
            <FormInput<ConvertApplicantFormValues>
              name="nis"
              label="Nomor Induk Siswa (NIS)"
              placeholder="Opsional, bisa diisi nanti di Data Siswa"
            />
            <FormInputOption<ConvertApplicantFormValues>
              name="classGroupId"
              label="Penempatan Rombel Awal"
              options={classOptions}
              placeholder="Pilih rombel aktif (opsional)..."
              searchPlaceholder="Cari rombel..."
              clearable
            />
            <FormSwitch<ConvertApplicantFormValues>
              name="createGuardianAccount"
              label="Buat / Hubungkan Akun Portal Orang Tua"
              description="Siapkan akses login Portal Wali untuk memantau rapor anak (password awal: password123)."
            />
            <FormDialogFooter onCancel={onClose} submitLabel="Konversi ke Siswa" isSubmitting={isPending} />
          </form>
        </FormProvider>
      )}
    </BaseDialog>
  );
}
