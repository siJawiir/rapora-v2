"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Hash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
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

export interface ObjectiveEditTarget {
  id: string;
  code: string;
  description: string;
  shortDescription: string | null;
  domain: string;
  termType: string | null;
  kktp: number | null;
  subject: { id: string; code: string; name: string };
  gradeLevel: { id: string; name: string };
}

interface ObjectiveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjects: { id: string; code: string; name: string }[];
  gradeLevels: { id: string; name: string; phase: string }[];
  defaultGradeLevelId?: string;
  defaultSubjectId?: string;
  editing?: ObjectiveEditTarget | null;
}

function resolveDefaults(args: {
  editing?: ObjectiveEditTarget | null;
  defaultSubjectId?: string;
  defaultGradeLevelId?: string;
  firstSubjectId: string;
  firstGradeLevelId: string;
}): LearningObjectiveInput {
  const { editing } = args;
  if (editing) {
    const term = editing.termType;
    const dom = editing.domain;
    return {
      id: editing.id,
      subjectId: editing.subject.id,
      gradeLevelId: editing.gradeLevel.id,
      termType: term === "GANJIL" || term === "GENAP" ? term : "ALL",
      domain: dom === "KI3_KNOWLEDGE" || dom === "KI4_SKILL" ? dom : "GENERAL",
      code: editing.code,
      description: editing.description,
      shortDescription: editing.shortDescription ?? "",
      kktp: editing.kktp,
    };
  }
  return {
    subjectId: args.defaultSubjectId ?? args.firstSubjectId,
    gradeLevelId: args.defaultGradeLevelId ?? args.firstGradeLevelId,
    termType: "ALL",
    domain: "GENERAL",
    code: "",
    description: "",
    shortDescription: "",
    kktp: null,
  };
}

export function ObjectiveDialog({
  open,
  onOpenChange,
  subjects,
  gradeLevels,
  defaultGradeLevelId,
  defaultSubjectId,
  editing,
}: ObjectiveDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const firstSubjectId = subjects.at(0)?.id ?? "";
  const firstGradeLevelId = gradeLevels.at(0)?.id ?? "";

  const subjectOptions = subjects.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` }));
  const levelOptions = gradeLevels.map((g) => ({ value: g.id, label: `${g.name} (${g.phase})` }));

  const methods = useForm<LearningObjectiveInput>({
    resolver: zodResolver(createLearningObjectiveSchema),
    defaultValues: resolveDefaults({ editing, defaultSubjectId, defaultGradeLevelId, firstSubjectId, firstGradeLevelId }),
  });

  useEffect(() => {
    if (!open) return;
    methods.reset(resolveDefaults({ editing, defaultSubjectId, defaultGradeLevelId, firstSubjectId, firstGradeLevelId }));
  }, [open, editing, defaultGradeLevelId, defaultSubjectId, firstSubjectId, firstGradeLevelId, methods]);

  function onSubmit(values: LearningObjectiveInput): void {
    startTransition(async () => {
      const res = await upsertLearningObjectiveAction(values);
      if (res.serverError) { toast.error(res.serverError); return; }
      if (res.validationErrors) { toast.error("Periksa kode dan deskripsi TP/KD."); return; }
      toast.success(editing ? "TP / KD diperbarui." : "TP / KD ditambahkan ke Bank TP/KD.");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? `Edit TP / KD · ${editing.code}` : "Tambah TP / KD Baru"}
      description="Berlaku seragam untuk seluruh rombel pada tingkat yang dipilih."
      size="lg"
    >
      <FormProvider {...methods}>
        <form onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)} className="space-y-4 pt-3">
          <FormGroup label="Cakupan Mata Pelajaran &amp; Tingkat">
            <FormInputOption<LearningObjectiveInput> name="gradeLevelId" label="Tingkat / Fase" options={levelOptions} required />
            <FormInputOption<LearningObjectiveInput> name="subjectId" label="Mata Pelajaran" options={subjectOptions} required />
            <FormInputOption<LearningObjectiveInput> name="termType" label="Semester" options={TERM_TYPE_OPTIONS} searchable={false} />
            <FormInputOption<LearningObjectiveInput> name="domain" label="Domain Penilaian" options={DOMAIN_OPTIONS} searchable={false} />
          </FormGroup>

          <FormGroup label="Detail Tujuan Pembelajaran / KD">
            <FormInput<LearningObjectiveInput> name="code" label="Kode TP / KD" placeholder="Contoh: TP.1 / KD 3.1" leftIcon={<Hash className="size-4" />} required />
            <FormInputNumber<LearningObjectiveInput> name="kktp" label="KKTP Khusus (Opsional)" placeholder="Kosongkan untuk pakai default" thousandSeparator={false} fallbackValue={null} min={0} max={100} />
            <FormTextarea<LearningObjectiveInput> name="description" label="Deskripsi Lengkap TP / KD" placeholder="Peserta didik mampu memahami dan menerapkan..." containerClassName="sm:col-span-2" required />
            <FormInput<LearningObjectiveInput> name="shortDescription" label="Ringkasan untuk Deskripsi Rapor (Opsional)" placeholder="Contoh: memahami konsep bilangan cacah hingga 100" containerClassName="sm:col-span-2" />
          </FormGroup>

          <FormDialogFooter isSubmitting={isPending} submitLabel={editing ? "Simpan Perubahan" : "Simpan TP / KD"} onCancel={() => { onOpenChange(false); }} />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
