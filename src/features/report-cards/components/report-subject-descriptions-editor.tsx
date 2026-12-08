"use client";

import { Label } from "@/components/ui/label";
import { Scrollable } from "@/components/ui/scrollable";
import { Textarea } from "@/components/ui/textarea";
import type { ReportCardSubjectItem } from "@/features/report-cards/types/report-card.types";

interface ReportSubjectDescriptionsEditorProps {
  subjects: ReportCardSubjectItem[];
  descMap: Partial<Record<string, string>>;
  onChangeDesc: (subjectRowId: string, value: string) => void;
}

export function ReportSubjectDescriptionsEditor({
  subjects,
  descMap,
  onChangeDesc,
}: ReportSubjectDescriptionsEditorProps): React.JSX.Element {
  if (subjects.length === 0) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
        Belum ada nilai mata pelajaran yang ditarik untuk siswa ini.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label className="text-xs font-semibold">
        Deskripsi Capaian Mapel ({subjects.length})
      </Label>
      <Scrollable className="max-h-[420px] rounded-xl border border-border bg-card">
        <div className="space-y-3.5 p-3.5">
          {subjects.map((sub) => (
            <div key={sub.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-semibold text-foreground">
                  {sub.subjectName}
                </span>
                <span className="shrink-0 font-medium text-muted-foreground tabular-nums">
                  Nilai {sub.finalScore ?? sub.knowledgeScore ?? "—"}
                  {sub.predicate ? ` (${sub.predicate})` : ""}
                </span>
              </div>
              <Textarea
                autoGrow
                spellCheck={false}
                value={descMap[sub.id] ?? ""}
                onChange={(e) => { onChangeDesc(sub.id, e.target.value); }}
                rows={2}
                placeholder="Deskripsi capaian siswa..."
                className="text-xs"
              />
            </div>
          ))}
        </div>
      </Scrollable>
    </div>
  );
}
