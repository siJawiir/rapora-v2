"use client";

import { Check, Layers } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormSwitch } from "@/components/forms/form-switch";
import type { AssessmentFormValues } from "@/features/assessment/schemas/assessment.schemas";
import type { ParallelAssignmentOption } from "@/features/assessment/types/assessment.types";
import { cn } from "@/lib/utils";

interface ParallelClassSyncFieldProps {
  parallelAssignments: ParallelAssignmentOption[];
  isEditing: boolean;
  hasTemplate: boolean;
}

export function ParallelClassSyncField({
  parallelAssignments,
  isEditing,
  hasTemplate,
}: ParallelClassSyncFieldProps): React.JSX.Element | null {
  const { setValue } = useFormContext<AssessmentFormValues>();
  const selectedIds = useWatch<AssessmentFormValues, "parallelAssignmentIds">({
    name: "parallelAssignmentIds",
  });

  if (parallelAssignments.length === 0) return null;

  if (isEditing) {
    if (!hasTemplate) return null;
    return (
      <FormSwitch<AssessmentFormValues>
        name="syncToParallel"
        label="Sinkronkan perubahan ke rombel paralel"
        description="Judul, bobot, dan TP/KD diperbarui serentak ke rombel setingkat tanpa mengubah tanggal atau nilai siswa."
      />
    );
  }

  const allSelected = selectedIds.length === parallelAssignments.length;

  function toggleOne(id: string): void {
    const next = selectedIds.includes(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id];
    setValue("parallelAssignmentIds", next, { shouldDirty: true });
  }

  function toggleAll(): void {
    setValue(
      "parallelAssignmentIds",
      allSelected ? [] : parallelAssignments.map((p) => p.id),
      { shouldDirty: true }
    );
  }

  return (
    <div className="space-y-2 rounded-xl border border-border bg-muted/25 p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Layers className="size-3.5 text-primary" />
          <span>Terapkan juga ke rombel setingkat</span>
        </div>
        <button
          type="button"
          onClick={toggleAll}
          className="text-[11px] font-medium text-primary hover:underline"
        >
          {allSelected ? "Lepas Semua" : "Pilih Semua"}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {parallelAssignments.map((p) => {
          const active = selectedIds.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => { toggleOne(p.id); }}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              {active ? <Check className="size-3" /> : null}
              <span>{p.classGroupName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
