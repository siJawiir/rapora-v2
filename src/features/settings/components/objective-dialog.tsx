"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Hash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import { upsertLearningObjectiveAction } from "@/features/settings/actions/curriculum.actions";
import {
  createLearningObjectiveSchema,
  type LearningObjectiveInput,
} from "@/features/settings/schemas/settings.schemas";

const TERM_TYPE_OPTIONS = [
  { value: "ALL", label: "Semua Semester" },
  { value: "GANJIL", label: "Semester Ganjil" },
  { value: "GENAP", label: "Semester Genap" },
];

const DOMAIN_OPTIONS = [
  { value: "GENERAL", label: "Umum (Kurikulum Nasional)" },
  { value: "KI3_KNOWLEDGE", label: "KI-3 Pengetahuan (K-13)" },
  { value: "KI4_SKILL", label: "KI-4 Keterampilan (K-13)" },
];

interface ObjectiveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjects: { id: string; code: string; name: string }[];
  gradeLevels: { id: string; name: string; phase: string }[];
}

export function ObjectiveDialog({
  open,
  onOpenChange,
  subjects,
  gradeLevels,
}: ObjectiveDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const subjectOptions = subjects.map((s) => ({
    value: s.id,
    label: `${s.name} (${s.code})`,
  }));
  const levelOptions = gradeLevels.map((g) => ({
    value: g.id,
    label: `${g.name} (${g.phase})`,
  }));

  const methods = useForm<LearningObjectiveInput>({
    resolver: zodResolver(createLearningObjectiveSchema),
    defaultValues: {
      subjectId: subjects[0]?.id ?? "",
      gradeLevelId: gradeLevels[0]?.id ?? "",
      termType: "ALL",
      domain: "GENERAL",
      code: "",
      description: "",
      shortDescription: "",
      kktp: null,
    },
  });

  function onSubmit(values: LearningObjectiveInput): void {
    startTransition(async () => {
      const res = await upsertLearningObjectiveAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.validationErrors) {
        toast.error("Periksa kode dan deskripsi TP/KD.");
        return;
      }
      toast.success("TP / KD disimpan ke Bank TP/KD.");
      methods.reset({
        subjectId: values.subjectId,
        gradeLevelId: values.gradeLevelId,
        termType: "ALL",
        domain: "GENERAL",
        code: "",
        description: "",
        shortDescription: "",
        kktp: null,
      });
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Tambah TP / KD Baru"
      description="Tujuan Pembelajaran (Kurikulum Nasional) atau Kompetensi Dasar (K-13)."
      size="lg"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-4"
        >
          <FormGroup label="Cakupan Mata Pelajaran &amp; Tingkat">
            <FormInputOption<LearningObjectiveInput>
              name="subjectId"
              label="Mata Pelajaran"
              options={subjectOptions}
              required
            />
            <FormInputOption<LearningObjectiveInput>
              name="gradeLevelId"
              label="Tingkat / Fase"
              options={levelOptions}
              required
            />
            <FormInputOption<LearningObjectiveInput>
              name="termType"
              label="Semester"
              options={TERM_TYPE_OPTIONS}
            />
            <FormInputOption<LearningObjectiveInput>
              name="domain"
              label="Domain Penilaian"
              options={DOMAIN_OPTIONS}
            />
          </FormGroup>

          <FormGroup label="Detail Tujuan Pembelajaran / KD">
            <FormInput<LearningObjectiveInput>
              name="code"
              label="Kode TP / KD"
              placeholder="Contoh: TP.1 / KD 3.1"
              leftIcon={<Hash className="size-4" />}
              required
            />
            <FormInputNumber<LearningObjectiveInput>
              name="kktp"
              label="KKTP Khusus (Opsional)"
              placeholder="Kosongkan untuk pakai default"
              fallbackValue={null}
              min={0}
              max={100}
            />
            <FormTextarea<LearningObjectiveInput>
              name="description"
              label="Deskripsi Lengkap TP / KD"
              placeholder="Peserta didik mampu memahami dan menerapkan..."
              containerClassName="sm:col-span-2"
              required
            />
          </FormGroup>

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel="Simpan TP / KD"
            onCancel={() => { onOpenChange(false); }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
