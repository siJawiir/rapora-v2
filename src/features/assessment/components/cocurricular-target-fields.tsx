"use client";

import { Check } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { getFieldError } from "@/components/forms/form-utils";
import { Badge } from "@/components/ui/badge";
import { Scrollable } from "@/components/ui/scrollable";
import type { CocurricularFormValues } from "@/features/assessment/schemas/assessment.schemas";
import type {
  CocurricularClassOption,
  ProfileDimensionOption,
} from "@/features/assessment/types/assessment.types";
import { cn } from "@/lib/utils";

interface CocurricularTargetFieldsProps {
  classGroups: CocurricularClassOption[];
  dimensions: ProfileDimensionOption[];
}

function toggleItem(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function CocurricularTargetFields({
  classGroups,
  dimensions,
}: CocurricularTargetFieldsProps): React.JSX.Element {
  const {
    setValue,
    formState: { errors },
  } = useFormContext<CocurricularFormValues>();

  const selectedClassIds = useWatch<CocurricularFormValues, "classGroupIds">({
    name: "classGroupIds",
  });
  const selectedDimCodes = useWatch<CocurricularFormValues, "dimensionCodes">({
    name: "dimensionCodes",
  });

  const classError = getFieldError(errors, "classGroupIds");
  const dimError = getFieldError(errors, "dimensionCodes");

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Rombel Peserta <span className="text-rose-500">*</span>
          </p>
          <Badge variant="outline" className="text-[10px]">
            {selectedClassIds.length} dipilih
          </Badge>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {classGroups.map((cg) => {
            const active = selectedClassIds.includes(cg.id);
            return (
              <button
                key={cg.id}
                type="button"
                onClick={() => {
                  setValue("classGroupIds", toggleItem(selectedClassIds, cg.id), {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {cg.name}
              </button>
            );
          })}
        </div>
        {classError ? <p className="text-[11px] font-medium text-rose-500">{classError}</p> : null}
      </div>

      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
            Dimensi yang Dinilai <span className="text-rose-500">*</span>
          </p>
          <Badge variant="outline" className="text-[10px]">
            {selectedDimCodes.length} dipilih
          </Badge>
        </div>
        <Scrollable className="max-h-40 rounded-lg border border-border bg-card">
          <div className="divide-y divide-border">
            {dimensions.map((dim) => {
              const active = selectedDimCodes.includes(dim.code);
              return (
                <button
                  key={dim.code}
                  type="button"
                  onClick={() => {
                    setValue("dimensionCodes", toggleItem(selectedDimCodes, dim.code), {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors",
                    active
                      ? "bg-primary/10 font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/40"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded border",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background"
                      )}
                    >
                      {active ? <Check className="size-3" /> : null}
                    </span>
                    <span>{dim.name}</span>
                  </span>
                  <span className="shrink-0 text-[10px] uppercase text-muted-foreground">
                    {dim.group}
                  </span>
                </button>
              );
            })}
          </div>
        </Scrollable>
        {dimError ? <p className="text-[11px] font-medium text-rose-500">{dimError}</p> : null}
      </div>
    </div>
  );
}
