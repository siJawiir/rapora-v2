"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { updateReportCardDetailsAction } from "@/features/report-cards/actions/report-compile.actions";
import { generateHomeroomNoteAiAction } from "@/features/report-cards/actions/report-workflow.actions";
import {
  ReportHomeroomNoteFields,
  type ReportCardEditorFormValues,
} from "@/features/report-cards/components/report-homeroom-note-fields";
import { ReportSubjectDescriptionsEditor } from "@/features/report-cards/components/report-subject-descriptions-editor";
import type { ReportCardItem } from "@/features/report-cards/types/report-card.types";
import { useAppAction } from "@/hooks/use-app-action";
import { useFormDraftStore } from "@/stores/form-draft-store";

interface ReportCardEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card: ReportCardItem;
}

const editorFormSchema = z.object({
  homeroomNote: z.string().trim().max(1000),
  sickDays: z.number().int().min(0).max(365),
  permitDays: z.number().int().min(0).max(365),
  absentDays: z.number().int().min(0).max(365),
  heightCm: z.number().min(30, "Minimal 30 cm.").max(250, "Maksimal 250 cm.").nullable(),
  weightKg: z.number().min(3, "Minimal 3 kg.").max(200, "Maksimal 200 kg.").nullable(),
  subjectDescriptions: z.array(
    z.object({ id: z.uuid(), description: z.string().trim().max(1000) })
  ),
});

function buildDefaultValues(card: ReportCardItem): ReportCardEditorFormValues {
  return {
    homeroomNote: card.homeroomNote ?? "",
    sickDays: card.sickDays ?? 0,
    permitDays: card.permitDays ?? 0,
    absentDays: card.absentDays ?? 0,
    heightCm: card.heightCm ?? null,
    weightKg: card.weightKg ?? null,
    subjectDescriptions: card.subjects.map((s) => ({
      id: s.id,
      description: s.description ?? "",
    })),
  };
}

export function ReportCardEditorDialog({
  open,
  onOpenChange,
  card,
}: ReportCardEditorDialogProps): React.JSX.Element {
  const saveDraft = useFormDraftStore((s) => s.saveDraft);
  const clearDraft = useFormDraftStore((s) => s.clearDraft);

  const methods = useForm<ReportCardEditorFormValues>({
    resolver: zodResolver(editorFormSchema),
    defaultValues: (() => {
      const stored = useFormDraftStore.getState().reportCardDrafts[card.id]?.data;
      if (stored && typeof stored === "object" && !Array.isArray(stored)) {
        const merged = {
          heightCm: card.heightCm ?? null,
          weightKg: card.weightKg ?? null,
          ...stored,
        };
        const parsed = editorFormSchema.safeParse(merged);
        if (parsed.success) return parsed.data;
      }
      return buildDefaultValues(card);
    })(),
  });

  const watchedValues = useWatch({ control: methods.control });

  useEffect(() => {
    if (methods.formState.isDirty) {
      saveDraft("reportCardDrafts", card.id, watchedValues);
    }
  }, [watchedValues, methods.formState.isDirty, saveDraft, card.id]);

  const aiNoteMutation = useAppAction({
    action: generateHomeroomNoteAiAction,
    successMessage: "Draf catatan wali kelas dibuat. Silakan tinjau sebelum menyimpan.",
    onSuccess: (data) => {
      if (data?.note) {
        methods.setValue("homeroomNote", data.note, { shouldDirty: true });
      }
    },
  });

  const saveMutation = useAppAction({
    action: updateReportCardDetailsAction,
    refreshRouter: true,
    successMessage: `Rapor ${card.fullName} diperbarui.`,
    onSuccess: () => {
      clearDraft("reportCardDrafts", card.id);
      onOpenChange(false);
    },
  });

  function onSubmit(values: ReportCardEditorFormValues): void {
    saveMutation.mutate({
      reportCardId: card.id,
      homeroomNote: values.homeroomNote,
      sickDays: Math.max(0, values.sickDays),
      permitDays: Math.max(0, values.permitDays),
      absentDays: Math.max(0, values.absentDays),
      heightCm: values.heightCm,
      weightKg: values.weightKg,
      subjectDescriptions: values.subjectDescriptions,
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Catatan & Rapor · ${card.fullName}`}
      description="Lengkapi catatan wali kelas, cek kehadiran S/I/A, dan sesuaikan deskripsi mapel bila perlu."
      maxWidth="sm:max-w-4xl"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-3"
        >
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <ReportHomeroomNoteFields
                isGenerating={aiNoteMutation.isPending}
                onGenerateAi={() => {
                  aiNoteMutation.mutate({ reportCardId: card.id });
                }}
              />
            </div>

            <div className="lg:col-span-7">
              <ReportSubjectDescriptionsEditor subjects={card.subjects} />
            </div>
          </div>

          <FormDialogFooter
            isSubmitting={saveMutation.isPending}
            submitLabel="Simpan Rapor"
            onCancel={() => {
              onOpenChange(false);
            }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
