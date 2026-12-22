"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import type { OptionItem } from "@/components/ui/input-option";
import { createTeachingObjectiveAction } from "@/features/teaching/actions/teaching.actions";
import { useAppAction } from "@/hooks/use-app-action";

interface TeachingObjectiveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teachingAssignmentId: string;
  isK13: boolean;
}

const objectiveFormSchema = z.object({
  code: z.string().trim().min(2, "Kode TP/KD minimal 2 karakter.").max(24),
  description: z
    .string()
    .trim()
    .min(5, "Deskripsi TP/KD minimal 5 karakter.")
    .max(400),
  shortDescription: z.string().trim().max(160).optional().or(z.literal("")),
  domain: z.enum(["GENERAL", "KI3_KNOWLEDGE", "KI4_SKILL"]),
  kktp: z.number().min(0).max(100).nullable().optional(),
  termType: z.enum(["", "GANJIL", "GENAP"]),
});

type ObjectiveFormValues = z.infer<typeof objectiveFormSchema>;

const TERM_OPTIONS: OptionItem[] = [
  { value: "GANJIL", label: "Ganjil" },
  { value: "GENAP", label: "Genap" },
];

const DOMAIN_OPTIONS: OptionItem[] = [
  { value: "KI3_KNOWLEDGE", label: "KI-3 Pengetahuan" },
  { value: "KI4_SKILL", label: "KI-4 Keterampilan" },
  { value: "GENERAL", label: "Umum" },
];

export function TeachingObjectiveDialog({
  open,
  onOpenChange,
  teachingAssignmentId,
  isK13,
}: TeachingObjectiveDialogProps): React.JSX.Element {
  const defaultDomain = isK13 ? "KI3_KNOWLEDGE" : "GENERAL";

  const methods = useForm<ObjectiveFormValues>({
    resolver: zodResolver(objectiveFormSchema),
    defaultValues: {
      code: "",
      description: "",
      shortDescription: "",
      domain: defaultDomain,
      kktp: 75,
      termType: "",
    },
  });

  const createObjective = useAppAction({
    action: createTeachingObjectiveAction,
    refreshRouter: true,
    successMessage: "TP/KD berhasil ditambahkan.",
    onSuccess: () => {
      methods.reset({
        code: "",
        description: "",
        shortDescription: "",
        domain: defaultDomain,
        kktp: 75,
        termType: "",
      });
      onOpenChange(false);
    },
  });

  function onSubmit(values: ObjectiveFormValues): void {
    createObjective.mutate({
      teachingAssignmentId,
      code: values.code,
      description: values.description,
      shortDescription: values.shortDescription,
      domain: values.domain,
      kktp: values.kktp ?? null,
      termType:
        values.termType === "GANJIL" || values.termType === "GENAP"
          ? values.termType
          : null,
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Tambah Tujuan Pembelajaran / KD"
      description="TP/KD ini akan tersedia di bank kurikulum tingkat ini dan dipakai pada asesmen serta deskripsi rapor."
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <FormInput<ObjectiveFormValues>
              name="code"
              label="Kode TP / KD"
              placeholder="Mis. TP.1 / 3.1"
              required
            />
            <FormInputNumber<ObjectiveFormValues>
              name="kktp"
              label="KKTP / KKM"
              min={0}
              max={100}
              thousandSeparator={false}
              fallbackValue={null}
              placeholder="75"
            />
            <FormInputOption<ObjectiveFormValues>
              name="termType"
              label="Semester (Opsional)"
              searchable={false}
              placeholder="Semua semester"
              options={TERM_OPTIONS}
            />
          </div>

          {isK13 && (
            <FormInputOption<ObjectiveFormValues>
              name="domain"
              label="Ranah Kurikulum 2013"
              clearable={false}
              searchable={false}
              options={DOMAIN_OPTIONS}
            />
          )}

          <FormTextarea<ObjectiveFormValues>
            name="description"
            label="Deskripsi Lengkap TP / KD"
            placeholder="Contoh: Peserta didik mampu menyelesaikan operasi pecahan..."
            rows={3}
            required
          />

          <FormInput<ObjectiveFormValues>
            name="shortDescription"
            label="Ringkasan untuk Deskripsi Rapor (Opsional)"
            placeholder="Contoh: menyelesaikan operasi pecahan berpenyebut berbeda"
          />

          <FormDialogFooter
            isSubmitting={createObjective.isPending}
            submitLabel="Simpan TP / KD"
            onCancel={() => {
              onOpenChange(false);
            }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
