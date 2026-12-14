"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { BaseDialog } from "@/components/ui/base-dialog";
import { upsertAssessmentAction } from "@/features/assessment/actions/assessment.actions";
import { AssessmentFormBody } from "@/features/assessment/components/assessment-form-body";
import type { PolicyComponent } from "@/features/assessment/engine/grading-types";
import {
  assessmentFormSchema,
  type AssessmentFormValues,
} from "@/features/assessment/schemas/assessment.schemas";
import type {
  GradebookAssessmentCol,
  GradebookObjectiveOption,
  ParallelAssignmentOption,
} from "@/features/assessment/types/assessment.types";
import {
  ASSESSMENT_PRESETS,
  resolvePresetComponentKey,
  type AssessmentPresetKey,
} from "@/features/assessment/utils/assessment-ux-helpers";

interface AssessmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teachingAssignmentId: string;
  termId: string;
  isK13: boolean;
  components: PolicyComponent[];
  objectives: GradebookObjectiveOption[];
  parallelAssignments: ParallelAssignmentOption[];
  editing: GradebookAssessmentCol | null;
  initialPreset?: AssessmentPresetKey | null;
}

function formatAssessmentSaveToast(affected: number, isEditing: boolean): string {
  if (affected > 1) {
    return isEditing
      ? `Penilaian disinkronkan ke ${affected} rombel.`
      : `Penilaian dibuat untuk ${affected} rombel setingkat.`;
  }
  return isEditing ? "Penilaian diperbarui." : "Penilaian baru dibuat.";
}

function getTodayKey(): string {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

function resolveDomain(
  isK13: boolean,
  hint: "GENERAL" | "KI3_KNOWLEDGE" | "KI4_SKILL"
): AssessmentFormValues["domain"] {
  if (!isK13) return "GENERAL";
  return hint === "KI4_SKILL" ? "KI4_SKILL" : "KI3_KNOWLEDGE";
}

function buildDefaultValues(args: {
  teachingAssignmentId: string;
  termId: string;
  isK13: boolean;
  components: readonly PolicyComponent[];
  parallelAssignments: readonly ParallelAssignmentOption[];
  editing: GradebookAssessmentCol | null;
  presetKey: AssessmentPresetKey;
}): AssessmentFormValues {
  if (args.editing) {
    return {
      id: args.editing.id,
      teachingAssignmentId: args.teachingAssignmentId,
      termId: args.termId,
      title: args.editing.title,
      purpose: args.editing.purpose,
      domain: args.editing.domain,
      componentKey: args.editing.componentKey ?? args.components.at(0)?.key ?? "",
      technique: args.editing.technique,
      date: args.editing.date,
      maxScore: args.editing.maxScore,
      weight: args.editing.weight,
      objectiveIds: args.editing.objectiveIds,
      parallelAssignmentIds: [],
      syncToParallel: Boolean(args.editing.templateId),
    };
  }
  const preset =
    ASSESSMENT_PRESETS.find((p) => p.key === args.presetKey) ?? ASSESSMENT_PRESETS[0];
  return {
    teachingAssignmentId: args.teachingAssignmentId,
    termId: args.termId,
    title: "",
    purpose: preset.purpose,
    domain: resolveDomain(args.isK13, preset.domainHint),
    componentKey: resolvePresetComponentKey(preset.key, args.components),
    technique: preset.technique,
    date: getTodayKey(),
    maxScore: 100,
    weight: 1,
    objectiveIds: [],
    parallelAssignmentIds: args.parallelAssignments
      .filter((p) => p.isMine)
      .map((p) => p.id),
    syncToParallel: false,
  };
}

export function AssessmentDialog({
  open,
  onOpenChange,
  teachingAssignmentId,
  termId,
  isK13,
  components,
  objectives,
  parallelAssignments,
  editing,
  initialPreset,
}: AssessmentDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activePreset, setActivePreset] = useState<AssessmentPresetKey>(
    initialPreset ?? "SUMMATIVE_TOPIC"
  );

  const methods = useForm<AssessmentFormValues>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: buildDefaultValues({
      teachingAssignmentId,
      termId,
      isK13,
      components,
      parallelAssignments,
      editing,
      presetKey: initialPreset ?? "SUMMATIVE_TOPIC",
    }),
  });

  useEffect(() => {
    if (!open) return;
    methods.reset(
      buildDefaultValues({
        teachingAssignmentId,
        termId,
        isK13,
        components,
        parallelAssignments,
        editing,
        presetKey: initialPreset ?? "SUMMATIVE_TOPIC",
      })
    );
  }, [
    open,
    editing,
    initialPreset,
    teachingAssignmentId,
    termId,
    isK13,
    components,
    parallelAssignments,
    methods,
  ]);

  function applyPreset(presetKey: AssessmentPresetKey): void {
    const preset = ASSESSMENT_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    setActivePreset(presetKey);
    methods.setValue("purpose", preset.purpose, { shouldDirty: true });
    methods.setValue("technique", preset.technique, { shouldDirty: true });
    methods.setValue("componentKey", resolvePresetComponentKey(presetKey, components), {
      shouldDirty: true,
    });
    if (isK13) {
      methods.setValue("domain", resolveDomain(true, preset.domainHint), { shouldDirty: true });
    }
  }

  function onSubmit(values: AssessmentFormValues): void {
    startTransition(async () => {
      const res = await upsertAssessmentAction({
        ...values,
        componentKey: values.purpose === "SUMMATIVE" ? values.componentKey : "",
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      const affected = res.data?.affectedCount ?? 1;
      toast.success(formatAssessmentSaveToast(affected, Boolean(editing)));
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Penilaian" : "Buat Penilaian Baru"}
      description="Pilih jenis penilaian, lengkapi detail singkat di kiri, lalu centang TP/KD terkait di kanan."
      maxWidth="sm:max-w-4xl"
    >
      <FormProvider {...methods}>
        <AssessmentFormBody
          editing={editing}
          isK13={isK13}
          activePreset={activePreset}
          onSelectPreset={applyPreset}
          components={components}
          objectives={objectives}
          parallelAssignments={parallelAssignments}
          isPending={isPending}
          onCancel={() => { onOpenChange(false); }}
          onSubmit={(e) => { void methods.handleSubmit(onSubmit)(e); }}
        />
      </FormProvider>
    </BaseDialog>
  );
}
