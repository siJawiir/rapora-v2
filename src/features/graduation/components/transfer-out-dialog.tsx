"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import type { OptionItem } from "@/components/ui/input-option";
import { createTransferOutAction } from "@/features/graduation/actions/transfer.actions";
import { useGraduationAction } from "@/features/graduation/hooks/use-graduation-action";
import {
  transferOutFormSchema,
  type TransferOutFormValues,
} from "@/features/graduation/schemas/graduation-form.schemas";
import type { ActiveStudentOption } from "@/features/graduation/types/graduation.types";

interface TransferOutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeStudents: ActiveStudentOption[];
}

export function TransferOutDialog({
  open,
  onOpenChange,
  activeStudents,
}: TransferOutDialogProps): React.JSX.Element {
  const { isPending, run } = useGraduationAction();

  const methods = useForm<TransferOutFormValues>({
    resolver: zodResolver(transferOutFormSchema),
    defaultValues: {
      studentId: "",
      date: new Date().toISOString().slice(0, 10),
      otherSchool: "",
      reason: "",
      letterNumber: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    methods.reset({
      studentId: "",
      date: new Date().toISOString().slice(0, 10),
      otherSchool: "",
      reason: "",
      letterNumber: "",
    });
  }, [open, methods]);

  const studentOptions: OptionItem[] = activeStudents.map((s) => ({
    value: s.id,
    label: s.fullName,
    description: `${s.className ?? "Tanpa Rombel"} · NIS ${s.nis ?? "—"}`,
  }));

  function handleSubmit(values: TransferOutFormValues): void {
    run(
      "transfer-out",
      () =>
        createTransferOutAction({
          studentId: values.studentId,
          date: values.date,
          otherSchool: values.otherSchool,
          reason: values.reason,
          letterNumber: values.letterNumber || undefined,
        }),
      {
        successMessage: (data) =>
          `Mutasi keluar tercatat (No. Surat: ${data.letterNumber}).`,
        errorFallback: "Gagal memproses mutasi keluar.",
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
      title="Catat Mutasi Keluar Siswa"
      description="Status siswa menjadi pindah keluar dan surat keterangan pindah dibuat otomatis."
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(handleSubmit)(e)}
          className="space-y-4 pt-3"
        >
          <FormInputOption<TransferOutFormValues>
            name="studentId"
            label="Pilih Siswa Aktif"
            options={studentOptions}
            placeholder="Cari nama atau NIS siswa..."
            searchPlaceholder="Ketik nama siswa..."
            searchable
            required
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <FormDatePicker<TransferOutFormValues>
              name="date"
              label="Tanggal Pindah"
              required
            />
            <FormInput<TransferOutFormValues>
              name="letterNumber"
              label="Nomor Surat Pindah"
              placeholder="Otomatis jika dikosongkan"
              helperText="Kosongkan untuk nomor otomatis"
            />
          </div>

          <FormInput<TransferOutFormValues>
            name="otherSchool"
            label="Sekolah Tujuan"
            placeholder="Nama sekolah tujuan..."
            required
          />

          <FormTextarea<TransferOutFormValues>
            name="reason"
            label="Alasan Kepindahan"
            placeholder="Contoh: Mengikuti kepindahan tugas orang tua"
            rows={3}
            required
          />

          <FormDialogFooter
            onCancel={() => {
              onOpenChange(false);
            }}
            submitLabel="Proses Mutasi Keluar"
            isSubmitting={isPending}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
