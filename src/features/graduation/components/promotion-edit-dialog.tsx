"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle } from "lucide-react";
import { useEffect } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import type { OptionItem } from "@/components/ui/input-option";
import { updatePromotionDecisionAction } from "@/features/graduation/actions/promotion.actions";
import { useGraduationAction } from "@/features/graduation/hooks/use-graduation-action";
import {
  promotionDecisionFormSchema,
  type PromotionDecisionFormValues,
} from "@/features/graduation/schemas/graduation-form.schemas";
import type {
  GradeLevelOption,
  PromotionRowItem,
} from "@/features/graduation/types/graduation.types";

interface PromotionEditDialogProps {
  row: PromotionRowItem | null;
  gradeLevels: GradeLevelOption[];
  onClose: () => void;
}

const DECISION_OPTIONS: OptionItem[] = [
  { value: "PROMOTED", label: "Naik Kelas", description: "Melanjutkan ke tingkat berikutnya" },
  { value: "RETAINED", label: "Tinggal Kelas", description: "Mengulang di tingkat yang sama" },
];

export function PromotionEditDialog({
  row,
  gradeLevels,
  onClose,
}: PromotionEditDialogProps): React.JSX.Element {
  const { isPending, run } = useGraduationAction();

  const methods = useForm<PromotionDecisionFormValues>({
    resolver: zodResolver(promotionDecisionFormSchema),
    defaultValues: {
      decision: "PROMOTED",
      toGradeLevelId: "",
      note: "",
    },
  });

  useEffect(() => {
    if (!row) return;
    const defaultDecision =
      row.decision === "RETAINED" || row.proposed === "RETAINED"
        ? "RETAINED"
        : "PROMOTED";
    methods.reset({
      decision: defaultDecision,
      toGradeLevelId: row.toGradeLevelId ?? gradeLevels.at(0)?.id ?? "",
      note: row.note ?? "",
    });
  }, [row, gradeLevels, methods]);

  const currentDecision = useWatch({
    control: methods.control,
    name: "decision",
  });
  const gradeOptions: OptionItem[] = gradeLevels.map((gl) => ({
    value: gl.id,
    label: gl.name,
    description: `Fase ${gl.phase}`,
  }));

  function handleSubmit(values: PromotionDecisionFormValues): void {
    if (!row?.decisionId) return;
    const targetGrade =
      values.decision === "PROMOTED" && values.toGradeLevelId
        ? values.toGradeLevelId
        : null;

    run(
      `update-promo-${row.studentId}`,
      () =>
        updatePromotionDecisionAction({
          decisionId: row.decisionId ?? "",
          decision: values.decision,
          toGradeLevelId: targetGrade,
          note: values.note.trim() || undefined,
        }),
      {
        successMessage: `Keputusan untuk ${row.fullName} berhasil diperbarui.`,
        errorFallback: "Gagal menyimpan keputusan kenaikan.",
        onSuccess: onClose,
      }
    );
  }

  return (
    <BaseDialog
      open={Boolean(row)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={row ? `Keputusan Kenaikan · ${row.fullName}` : "Keputusan Kenaikan"}
      description={
        row
          ? `NIS ${row.nis ?? "—"} · Kehadiran ${row.attendancePercent ?? "—"}%`
          : undefined
      }
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(handleSubmit)(e)}
          className="space-y-4 pt-3"
        >
          {row?.needsDiscussion && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <div className="space-y-0.5">
                <p className="font-semibold">Memerlukan Pembahasan Rapat</p>
                <p>{row.discussionReasons.join(" · ")}</p>
              </div>
            </div>
          )}

          <FormInputOption<PromotionDecisionFormValues>
            name="decision"
            label="Keputusan Rapat"
            options={DECISION_OPTIONS}
            searchable={false}
            required
          />

          {currentDecision === "PROMOTED" && (
            <FormInputOption<PromotionDecisionFormValues>
              name="toGradeLevelId"
              label="Tingkat Tujuan"
              options={gradeOptions}
              placeholder="Pilih tingkat tujuan..."
              searchable={gradeOptions.length > 5}
            />
          )}

          <FormTextarea<PromotionDecisionFormValues>
            name="note"
            label="Catatan / Alasan Rapat"
            placeholder={
              currentDecision === "RETAINED"
                ? "Tuliskan alasan tinggal kelas minimal 5 karakter..."
                : "Catatan tambahan rapat guru (opsional)..."
            }
            rows={3}
            required={currentDecision === "RETAINED"}
            helperText={
              currentDecision === "RETAINED"
                ? "Wajib diisi minimal 5 karakter sebagai dokumentasi rapat."
                : "Opsional untuk keputusan naik kelas."
            }
          />

          <FormDialogFooter
            onCancel={onClose}
            submitLabel="Simpan Keputusan"
            isSubmitting={isPending}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
