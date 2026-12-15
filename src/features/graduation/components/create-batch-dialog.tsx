"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { BaseDialog } from "@/components/ui/base-dialog";
import { createGraduationBatchAction } from "@/features/graduation/actions/graduation.actions";
import { useGraduationAction } from "@/features/graduation/hooks/use-graduation-action";
import {
  createBatchFormSchema,
  type CreateBatchFormValues,
} from "@/features/graduation/schemas/graduation-form.schemas";

interface CreateBatchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  academicYearId: string;
  academicYearName: string;
  finalStudentsCount: number;
}

export function CreateBatchDialog({
  open,
  onOpenChange,
  academicYearId,
  academicYearName,
  finalStudentsCount,
}: CreateBatchDialogProps): React.JSX.Element {
  const { isPending, run } = useGraduationAction();

  const methods = useForm<CreateBatchFormValues>({
    resolver: zodResolver(createBatchFormSchema),
    defaultValues: {
      name: `Kelulusan ${academicYearName}`,
      graduationDate: new Date().toISOString().slice(0, 10),
      minAttendancePercent: 80,
    },
  });

  useEffect(() => {
    if (!open) return;
    methods.reset({
      name: `Kelulusan ${academicYearName}`,
      graduationDate: new Date().toISOString().slice(0, 10),
      minAttendancePercent: 80,
    });
  }, [open, academicYearName, methods]);

  function handleSubmit(values: CreateBatchFormValues): void {
    if (!academicYearId) return;
    run(
      "create-batch",
      () =>
        createGraduationBatchAction({
          academicYearId,
          name: values.name,
          graduationDate: values.graduationDate || undefined,
          minAttendancePercent: values.minAttendancePercent,
        }),
      {
        successMessage: (data) =>
          `Batch kelulusan dibuat untuk ${data.candidateCount} kandidat.`,
        errorFallback: "Gagal membuat batch kelulusan.",
        onSuccess: () => {
          onOpenChange(false);
        },
      }
    );
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Buat Batch Kelulusan Baru"
      description={`Otomatis menarik ${finalStudentsCount} kandidat aktif dari rombel tingkat akhir.`}
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(handleSubmit)(e)}
          className="space-y-4 pt-3"
        >
          <FormInput<CreateBatchFormValues>
            name="name"
            label="Nama Batch Kelulusan"
            placeholder="Contoh: Kelulusan Angkatan 2026/2027"
            required
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <FormDatePicker<CreateBatchFormValues>
              name="graduationDate"
              label="Tanggal Kelulusan"
            />
            <FormInputNumber<CreateBatchFormValues>
              name="minAttendancePercent"
              label="Minimal Kehadiran"
              rightAddon="%"
              min={0}
              max={100}
              fallbackValue={80}
              required
            />
          </div>

          <FormDialogFooter
            onCancel={() => {
              onOpenChange(false);
            }}
            submitLabel="Buat Batch"
            isSubmitting={isPending}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
