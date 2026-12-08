"use client";

import { Check, Target } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { getFieldError } from "@/components/forms/form-utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Scrollable } from "@/components/ui/scrollable";
import type { AssessmentFormValues } from "@/features/assessment/schemas/assessment.schemas";
import type { GradebookObjectiveOption } from "@/features/assessment/types/assessment.types";
import { cn } from "@/lib/utils";

interface ObjectiveSelectorFieldProps {
  objectives: GradebookObjectiveOption[];
}

export function ObjectiveSelectorField({
  objectives,
}: ObjectiveSelectorFieldProps): React.JSX.Element {
  const {
    setValue,
    formState: { errors },
  } = useFormContext<AssessmentFormValues>();
  const selectedIds = useWatch<AssessmentFormValues, "objectiveIds">({
    name: "objectiveIds",
  });

  const errorMsg = getFieldError(errors, "objectiveIds");
  const allSelected = objectives.length > 0 && selectedIds.length === objectives.length;

  function toggleObjective(id: string): void {
    const next = selectedIds.includes(id)
      ? selectedIds.filter((item) => item !== id)
      : [...selectedIds, id];
    setValue("objectiveIds", next, { shouldDirty: true, shouldValidate: true });
  }

  function toggleAll(): void {
    const next = allSelected ? [] : objectives.map((o) => o.id);
    setValue("objectiveIds", next, { shouldDirty: true, shouldValidate: true });
  }

  return (
    <fieldset className="flex h-full flex-col space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2 dark:border-slate-800">
        <div className="flex items-center gap-1.5">
          <Target className="size-3.5 text-primary" />
          <legend className="text-xs font-bold text-slate-800 dark:text-slate-200">
            2. Tujuan Pembelajaran / KD
          </legend>
          {objectives.length > 0 ? (
            <Badge variant="outline" className="text-[10px]">
              {selectedIds.length} dipilih
            </Badge>
          ) : null}
        </div>
        {objectives.length > 0 ? (
          <Button type="button" size="xs" variant="ghost" onClick={toggleAll}>
            {allSelected ? "Kosongkan" : "Pilih Semua"}
          </Button>
        ) : null}
      </div>

      {objectives.length > 0 ? (
        <>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Pilih TP/KD yang diukur agar deskripsi capaian pada rapor siswa terisi otomatis.
          </p>
          <Scrollable className="max-h-60 rounded-lg border border-border bg-card">
            <div className="divide-y divide-border">
              {objectives.map((obj) => {
                const isChecked = selectedIds.includes(obj.id);
                return (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => { toggleObjective(obj.id); }}
                    className={cn(
                      "flex w-full items-start gap-2.5 px-3 py-2 text-left text-xs transition-colors",
                      isChecked
                        ? "bg-primary/10 text-foreground"
                        : "text-muted-foreground hover:bg-muted/40"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border",
                        isChecked
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background"
                      )}
                    >
                      {isChecked ? <Check className="size-3" /> : null}
                    </span>
                    <span className="shrink-0 font-semibold text-primary">{obj.code}</span>
                    <span className="line-clamp-2 flex-1">{obj.description}</span>
                  </button>
                );
              })}
            </div>
          </Scrollable>
        </>
      ) : (
        <div className="flex flex-1 items-center rounded-lg border border-dashed border-border bg-card/70 p-4 text-xs leading-relaxed text-muted-foreground">
          Belum ada TP/KD terdaftar untuk mapel &amp; tingkat ini. Anda tetap bisa membuat penilaian sekarang — deskripsi rapor otomatis akan aktif setelah TP/KD ditambahkan di menu Kelas Saya.
        </div>
      )}

      {errorMsg ? (
        <p className="text-[11px] font-medium text-rose-500">{errorMsg}</p>
      ) : null}
    </fieldset>
  );
}
