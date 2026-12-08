"use client";

import { ChevronDown, ChevronUp, Settings2 } from "lucide-react";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { FormGroup } from "@/components/forms/form-group";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { FormInputOption } from "@/components/forms/form-input-option";
import { Button } from "@/components/ui/button";
import type { PolicyComponent } from "@/features/assessment/engine/grading-types";
import type { AssessmentFormValues } from "@/features/assessment/schemas/assessment.schemas";
import { TECHNIQUE_LABELS } from "@/features/assessment/utils/assessment-ux-helpers";

interface AssessmentAdvancedFieldsProps {
  components: PolicyComponent[];
  defaultOpen: boolean;
}

const TECHNIQUE_OPTIONS = Object.entries(TECHNIQUE_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export function AssessmentAdvancedFields({
  components,
  defaultOpen,
}: AssessmentAdvancedFieldsProps): React.JSX.Element {
  const [open, setOpen] = useState(defaultOpen);
  const { control } = useFormContext<AssessmentFormValues>();
  const purpose = useWatch({ control, name: "purpose" });
  const technique = useWatch({ control, name: "technique" });
  const componentKey = useWatch({ control, name: "componentKey" });
  const maxScore = useWatch({ control, name: "maxScore" });

  const componentSummary =
    purpose === "SUMMATIVE" && componentKey
      ? `Komponen ${componentKey}`
      : "Latihan tanpa bobot rapor";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/25 px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Settings2 className="size-3.5 shrink-0" />
          <span>
            {TECHNIQUE_LABELS[technique]} · {componentSummary} · Skor Maks {maxScore}
          </span>
        </div>
        <Button
          type="button"
          size="xs"
          variant="ghost"
          onClick={() => { setOpen((prev) => !prev); }}
        >
          <span>{open ? "Tutup Pengaturan" : "Ubah Pengaturan"}</span>
          {open ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
        </Button>
      </div>

      {open ? (
        <FormGroup
          label="Pengaturan Lanjutan"
          description="Sesuaikan teknik penilaian, pemetaan komponen rapor, dan skala skor bila perlu."
        >
          <FormInputOption<AssessmentFormValues>
            name="technique"
            label="Teknik Penilaian"
            clearable={false}
            searchable={false}
            options={TECHNIQUE_OPTIONS}
          />
          {purpose === "SUMMATIVE" && components.length > 0 ? (
            <FormInputOption<AssessmentFormValues>
              name="componentKey"
              label="Komponen Nilai Rapor"
              clearable={false}
              searchable={false}
              options={components.map((c) => ({
                value: c.key,
                label: `${c.key} — ${c.label}`,
              }))}
            />
          ) : null}
          <FormInputNumber<AssessmentFormValues>
            name="maxScore"
            label="Skor Maksimal"
            min={1}
            max={1000}
            fallbackValue={100}
          />
          <FormInputNumber<AssessmentFormValues>
            name="weight"
            label="Bobot Penilaian"
            min={0.1}
            max={100}
            step={0.5}
            fallbackValue={1}
          />
        </FormGroup>
      ) : null}
    </div>
  );
}
