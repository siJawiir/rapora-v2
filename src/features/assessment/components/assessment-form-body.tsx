"use client";

import type { SyntheticEvent } from "react";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { AssessmentAdvancedFields } from "@/features/assessment/components/assessment-advanced-fields";
import { AssessmentPresetPicker } from "@/features/assessment/components/assessment-preset-picker";
import { ObjectiveSelectorField } from "@/features/assessment/components/objective-selector-field";
import { ParallelClassSyncField } from "@/features/assessment/components/parallel-class-sync-field";
import type { PolicyComponent } from "@/features/assessment/engine/grading-types";
import type { AssessmentFormValues } from "@/features/assessment/schemas/assessment.schemas";
import type {
  GradebookAssessmentCol,
  GradebookObjectiveOption,
  ParallelAssignmentOption,
} from "@/features/assessment/types/assessment.types";
import {
  ASSESSMENT_PRESETS,
  type AssessmentPresetKey,
} from "@/features/assessment/utils/assessment-ux-helpers";

interface AssessmentFormBodyProps {
  editing: GradebookAssessmentCol | null;
  isK13: boolean;
  activePreset: AssessmentPresetKey;
  onSelectPreset: (presetKey: AssessmentPresetKey) => void;
  components: PolicyComponent[];
  objectives: GradebookObjectiveOption[];
  parallelAssignments: ParallelAssignmentOption[];
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (e: SyntheticEvent<HTMLFormElement>) => void;
}

const DOMAIN_OPTIONS = [
  { value: "KI3_KNOWLEDGE", label: "KI-3 Pengetahuan" },
  { value: "KI4_SKILL", label: "KI-4 Keterampilan" },
  { value: "GENERAL", label: "Umum" },
];

const PURPOSE_OPTIONS = [
  { value: "SUMMATIVE", label: "Sumatif (Masuk Rapor)" },
  { value: "FORMATIVE", label: "Formatif (Latihan Saja)" },
];

export function AssessmentFormBody({
  editing,
  isK13,
  activePreset,
  onSelectPreset,
  components,
  objectives,
  parallelAssignments,
  isPending,
  onCancel,
  onSubmit,
}: AssessmentFormBodyProps): React.JSX.Element {
  const activePresetItem =
    ASSESSMENT_PRESETS.find((p) => p.key === activePreset) ?? ASSESSMENT_PRESETS[0];

  return (
    <form onSubmit={onSubmit} className="space-y-4 pt-3">
      {!editing ? (
        <AssessmentPresetPicker activePreset={activePreset} onSelect={onSelectPreset} />
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <FormGroup label="1. Informasi Utama">
            <FormInput<AssessmentFormValues>
              name="title"
              label="Judul Penilaian"
              placeholder={activePresetItem.titlePlaceholder}
              containerClassName="sm:col-span-2"
              required
            />
            <FormDatePicker<AssessmentFormValues>
              name="date"
              label="Tanggal Penilaian"
              clearable={false}
              required
            />
            <FormInputOption<AssessmentFormValues>
              name="purpose"
              label="Masuk Nilai Rapor?"
              clearable={false}
              searchable={false}
              options={PURPOSE_OPTIONS}
            />
            {isK13 ? (
              <FormInputOption<AssessmentFormValues>
                name="domain"
                label="Ranah Kurikulum 2013"
                clearable={false}
                searchable={false}
                containerClassName="sm:col-span-2"
                options={DOMAIN_OPTIONS}
              />
            ) : null}
          </FormGroup>

          <AssessmentAdvancedFields
            key={editing?.id ?? "new"}
            components={components}
            defaultOpen={Boolean(editing)}
          />

          <ParallelClassSyncField
            parallelAssignments={parallelAssignments}
            isEditing={Boolean(editing)}
            hasTemplate={Boolean(editing?.templateId)}
          />
        </div>

        <div className="lg:col-span-5">
          <ObjectiveSelectorField objectives={objectives} />
        </div>
      </div>

      <FormDialogFooter
        isSubmitting={isPending}
        submitLabel={editing ? "Simpan Perubahan" : "Buat Penilaian"}
        onCancel={onCancel}
      />
    </form>
  );
}
