"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import type { OptionItem } from "@/components/ui/input-option";
import { createTransferInAction } from "@/features/graduation/actions/transfer.actions";
import { TransferInFields } from "@/features/graduation/components/transfer-in-fields";
import { useGraduationAction } from "@/features/graduation/hooks/use-graduation-action";
import {
  transferInFormSchema,
  type TransferInFormValues,
} from "@/features/graduation/schemas/graduation-form.schemas";
import type { ClassGroupOption } from "@/features/graduation/types/graduation.types";

interface TransferInDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  allClasses: ClassGroupOption[];
}

export function TransferInDialog({
  open,
  onOpenChange,
  allClasses,
}: TransferInDialogProps): React.JSX.Element {
  const { isPending, run } = useGraduationAction();

  const methods = useForm<TransferInFormValues>({
    resolver: zodResolver(transferInFormSchema),
    defaultValues: {
      fullName: "",
      gender: "L",
      birthPlace: "",
      birthDate: "",
      nis: "",
      nisn: "",
      otherSchool: "",
      date: new Date().toISOString().slice(0, 10),
      reason: "",
      classGroupId: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    methods.reset({
      fullName: "",
      gender: "L",
      birthPlace: "",
      birthDate: "",
      nis: "",
      nisn: "",
      otherSchool: "",
      date: new Date().toISOString().slice(0, 10),
      reason: "",
      classGroupId: "",
    });
  }, [open, methods]);

  const classOptions: OptionItem[] = allClasses.map((cg) => ({
    value: cg.id,
    label: cg.name,
    description: `${cg.gradeLevelName} · ${cg.studentCount} siswa`,
  }));

  function handleSubmit(values: TransferInFormValues): void {
    run(
      "transfer-in",
      () =>
        createTransferInAction({
          fullName: values.fullName,
          gender: values.gender,
          birthPlace: values.birthPlace || undefined,
          birthDate: values.birthDate,
          nis: values.nis || undefined,
          nisn: values.nisn || undefined,
          otherSchool: values.otherSchool,
          date: values.date,
          reason: values.reason || undefined,
          classGroupId: values.classGroupId || undefined,
        }),
      {
        successMessage: `Siswa mutasi masuk ${values.fullName} berhasil didaftarkan.`,
        errorFallback: "Gagal mencatat mutasi masuk.",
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
      title="Daftarkan Mutasi Masuk Siswa"
      description="Tambahkan data siswa pindahan baru dan tempatkan langsung ke rombel bila sudah tersedia."
      size="xl"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(handleSubmit)(e)}
          className="space-y-4 pt-3"
        >
          <TransferInFields classOptions={classOptions} />

          <FormDialogFooter
            onCancel={() => {
              onOpenChange(false);
            }}
            submitLabel="Daftarkan Mutasi Masuk"
            isSubmitting={isPending}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
