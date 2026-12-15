"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import type { OptionItem } from "@/components/ui/input-option";
import { updateGraduateAction } from "@/features/graduation/actions/graduation.actions";
import { useGraduationAction } from "@/features/graduation/hooks/use-graduation-action";
import {
  editGraduateFormSchema,
  type EditGraduateFormValues,
} from "@/features/graduation/schemas/graduation-form.schemas";
import type { GraduateRowItem } from "@/features/graduation/types/graduation.types";

interface GraduateEditDialogProps {
  graduate: GraduateRowItem | null;
  docLabel: string;
  onClose: () => void;
}

const RESULT_OPTIONS: OptionItem[] = [
  { value: "GRADUATED", label: "Lulus", description: "Memenuhi syarat kelulusan" },
  { value: "DEFERRED", label: "Ditunda", description: "Menunggu penyelesaian syarat" },
  { value: "NOT_GRADUATED", label: "Tidak Lulus", description: "Mengulang di tingkat akhir" },
];

export function GraduateEditDialog({
  graduate,
  docLabel,
  onClose,
}: GraduateEditDialogProps): React.JSX.Element {
  const { isPending, run } = useGraduationAction();

  const methods = useForm<EditGraduateFormValues>({
    resolver: zodResolver(editGraduateFormSchema),
    defaultValues: {
      result: "GRADUATED",
      sklNumber: "",
      diplomaNumber: "",
      nextSchool: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (!graduate) return;
    methods.reset({
      result: graduate.result,
      sklNumber: graduate.sklNumber ?? "",
      diplomaNumber: graduate.diplomaNumber ?? "",
      nextSchool: graduate.nextSchool ?? "",
      notes: graduate.notes ?? "",
    });
  }, [graduate, methods]);

  function handleSubmit(values: EditGraduateFormValues): void {
    if (!graduate) return;
    run(
      `update-grad-${graduate.id}`,
      () =>
        updateGraduateAction({
          graduateId: graduate.id,
          result: values.result,
          sklNumber: values.sklNumber || undefined,
          diplomaNumber: values.diplomaNumber || undefined,
          nextSchool: values.nextSchool || undefined,
          notes: values.notes || undefined,
        }),
      {
        successMessage: `Data kelulusan ${graduate.fullName} berhasil diperbarui.`,
        errorFallback: "Gagal memperbarui data kandidat.",
        onSuccess: onClose,
      }
    );
  }

  return (
    <BaseDialog
      open={Boolean(graduate)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={graduate ? `Edit Kelulusan · ${graduate.fullName}` : "Edit Kelulusan"}
      description={
        graduate
          ? `${graduate.className ?? "—"} · NIS ${graduate.nis ?? "—"}`
          : undefined
      }
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(handleSubmit)(e)}
          className="space-y-4 pt-3"
        >
          <FormInputOption<EditGraduateFormValues>
            name="result"
            label="Status Kelulusan"
            options={RESULT_OPTIONS}
            searchable={false}
            required
          />

          <FormGroup label="Nomor Dokumen & Sekolah Lanjutan" columns={2}>
            <FormInput<EditGraduateFormValues>
              name="sklNumber"
              label={`Nomor ${docLabel}`}
              placeholder="Otomatis dari sistem"
            />
            <FormInput<EditGraduateFormValues>
              name="diplomaNumber"
              label="Nomor Ijazah / Seri"
              placeholder="Opsional"
            />
            <FormInput<EditGraduateFormValues>
              name="nextSchool"
              label="Sekolah Lanjutan"
              placeholder="Contoh: SDN 01 / SMPN 02"
              containerClassName="sm:col-span-2"
            />
          </FormGroup>

          <FormTextarea<EditGraduateFormValues>
            name="notes"
            label="Catatan Kelulusan"
            placeholder="Catatan rapat kelulusan (opsional)..."
            rows={2}
          />

          <FormDialogFooter
            onCancel={onClose}
            submitLabel="Simpan Perubahan"
            isSubmitting={isPending}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
