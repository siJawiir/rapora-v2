"use client";

import { useFieldArray, useFormContext } from "react-hook-form";
import { FormTextarea } from "@/components/forms/form-textarea";
import { Label } from "@/components/ui/label";
import { Scrollable } from "@/components/ui/scrollable";
import type { ReportCardEditorFormValues } from "@/features/report-cards/components/report-homeroom-note-fields";
import type { ReportCardSubjectItem } from "@/features/report-cards/types/report-card.types";

interface ReportSubjectDescriptionsEditorProps {
  subjects: ReportCardSubjectItem[];
}

export function ReportSubjectDescriptionsEditor({
  subjects,
}: ReportSubjectDescriptionsEditorProps): React.JSX.Element {
  const { control } = useFormContext<ReportCardEditorFormValues>();
  const { fields } = useFieldArray({ control, name: "subjectDescriptions" });

  if (subjects.length === 0) {
    return (
      <div className="flex h-full items-center justify-center rounded-3xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
        Belum ada nilai mata pelajaran yang ditarik untuk siswa ini.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label className="text-xs font-semibold">
        Deskripsi Capaian Mapel ({subjects.length})
      </Label>
      <Scrollable className="max-h-[420px] rounded-3xl border border-border bg-card">
        <div className="space-y-3.5 p-4">
          {fields.map((field, index) => {
            const sub = subjects.at(index);
            if (!sub) return null;
            return (
              <div key={field.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-foreground">
                    {sub.subjectName}
                  </span>
                  <span className="shrink-0 font-medium text-muted-foreground tabular-nums">
                    Nilai {sub.finalScore ?? sub.knowledgeScore ?? "—"}
                    {sub.predicate ? ` (${sub.predicate})` : ""}
                  </span>
                </div>
                <FormTextarea<ReportCardEditorFormValues>
                  name={`subjectDescriptions.${index}.description`}
                  autoGrow
                  spellCheck={false}
                  rows={2}
                  placeholder="Deskripsi capaian siswa..."
                  className="text-xs"
                />
              </div>
            );
          })}
        </div>
      </Scrollable>
    </div>
  );
}
