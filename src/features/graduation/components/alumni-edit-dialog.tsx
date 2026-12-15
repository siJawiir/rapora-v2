"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { BaseDialog } from "@/components/ui/base-dialog";
import { upsertAlumniProfileAction } from "@/features/graduation/actions/alumni.actions";
import { useGraduationAction } from "@/features/graduation/hooks/use-graduation-action";
import {
  editAlumniFormSchema,
  type EditAlumniFormValues,
} from "@/features/graduation/schemas/graduation-form.schemas";
import type { AlumniRowItem } from "@/features/graduation/types/graduation.types";

interface AlumniEditDialogProps {
  alumni: AlumniRowItem | null;
  onClose: () => void;
}

export function AlumniEditDialog({
  alumni,
  onClose,
}: AlumniEditDialogProps): React.JSX.Element {
  const { isPending, run } = useGraduationAction();

  const methods = useForm<EditAlumniFormValues>({
    resolver: zodResolver(editAlumniFormSchema),
    defaultValues: {
      activity: "",
      institution: "",
      contact: "",
    },
  });

  useEffect(() => {
    if (!alumni) return;
    methods.reset({
      activity: alumni.activity ?? "",
      institution: alumni.institution ?? "",
      contact: alumni.contact ?? "",
    });
  }, [alumni, methods]);

  function handleSubmit(values: EditAlumniFormValues): void {
    if (!alumni) return;
    run(
      `update-alumni-${alumni.studentId}`,
      () =>
        upsertAlumniProfileAction({
          studentId: alumni.studentId,
          activity: values.activity || undefined,
          institution: values.institution || undefined,
          contact: values.contact || undefined,
        }),
      {
        successMessage: `Tracer study ${alumni.fullName} berhasil disimpan.`,
        errorFallback: "Gagal memperbarui profil alumni.",
        onSuccess: onClose,
      }
    );
  }

  return (
    <BaseDialog
      open={Boolean(alumni)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={alumni ? `Update Tracer · ${alumni.fullName}` : "Update Tracer Study"}
      description={
        alumni
          ? `NIS ${alumni.nis ?? "—"} · Lulusan ${alumni.graduationYear ?? "—"}`
          : undefined
      }
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(handleSubmit)(e)}
          className="space-y-4 pt-3"
        >
          <FormInput<EditAlumniFormValues>
            name="activity"
            label="Aktivitas / Jenjang Lanjutan"
            placeholder="Contoh: Sekolah Dasar (SD), Pesantren"
          />
          <FormInput<EditAlumniFormValues>
            name="institution"
            label="Nama Sekolah / Institusi Tujuan"
            placeholder="Contoh: SD Negeri 01 Kuto"
          />
          <FormInput<EditAlumniFormValues>
            name="contact"
            label="Kontak / No. WA Terbaru"
            placeholder="Contoh: 0812xxxxxxxx"
          />

          <FormDialogFooter
            onCancel={onClose}
            submitLabel="Simpan Tracer"
            isSubmitting={isPending}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
