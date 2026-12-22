"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardPaste } from "lucide-react";
import { useMemo } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { FormTextarea } from "@/components/forms/form-textarea";
import { Badge } from "@/components/ui/badge";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import type { GradebookStudentRow } from "@/features/assessment/types/assessment.types";
import { parsePastedScores } from "@/features/assessment/utils/assessment-ux-helpers";

interface PasteScoresDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  assessmentTitle: string;
  maxScore: number;
  students: GradebookStudentRow[];
  onApply: (scoresByStudentId: Partial<Record<string, number>>) => void;
}

const pasteScoresSchema = z.object({
  rawText: z.string(),
});

type PasteScoresFormValues = z.infer<typeof pasteScoresSchema>;

export function PasteScoresDialog({
  open,
  onOpenChange,
  assessmentTitle,
  maxScore,
  students,
  onApply,
}: PasteScoresDialogProps): React.JSX.Element {
  const methods = useForm<PasteScoresFormValues>({
    resolver: zodResolver(pasteScoresSchema),
    defaultValues: { rawText: "" },
  });

  const rawText = useWatch({
    control: methods.control,
    name: "rawText",
    defaultValue: "",
  });

  const parsedList = useMemo(
    () => parsePastedScores(rawText, maxScore),
    [rawText, maxScore]
  );

  const previewItems = useMemo(() => {
    return students.slice(0, 8).map((st, idx) => ({
      studentId: st.studentId,
      rollNumber: st.rollNumber ?? idx + 1,
      fullName: st.fullName,
      score: parsedList.at(idx) ?? null,
    }));
  }, [students, parsedList]);

  const validCount = useMemo(
    () =>
      students.filter((_, idx) => {
        const val = parsedList.at(idx);
        return val !== null && val !== undefined;
      }).length,
    [students, parsedList]
  );

  function handleApply(values: PasteScoresFormValues): void {
    const scores = parsePastedScores(values.rawText, maxScore);
    const mapped: Partial<Record<string, number>> = {};
    students.forEach((st, idx) => {
      const val = scores.at(idx);
      if (val !== null && val !== undefined) {
        mapped[st.studentId] = val;
      }
    });
    onApply(mapped);
    methods.reset({ rawText: "" });
    onOpenChange(false);
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Tempel Nilai dari Excel — ${assessmentTitle}`}
      description={`Salin 1 kolom nilai dari Excel/Google Sheets lalu tempel di bawah (urutan sesuai daftar absen kelas, skor 0–${maxScore}).`}
      size="lg"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(handleApply)(e)}
          className="space-y-4 pt-3"
        >
          <FormTextarea<PasteScoresFormValues>
            name="rawText"
            rows={6}
            placeholder={"Contoh:\n85\n90,5\n78\n88"}
            className="font-mono text-xs"
          />

          <div className="space-y-2.5 rounded-3xl border border-border bg-muted/25 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">
                Pratinjau Urutan Siswa
              </span>
              <Badge variant={validCount > 0 ? "success" : "outline"}>
                {validCount} dari {students.length} siswa terbaca
              </Badge>
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {previewItems.map((item) => (
                <div
                  key={item.studentId}
                  className="flex items-center justify-between rounded-full border border-border/70 bg-card px-3.5 py-1.5 text-xs"
                >
                  <span className="truncate text-muted-foreground">
                    {String(item.rollNumber).padStart(2, "0")}. {item.fullName}
                  </span>
                  <span className="ml-2 font-semibold text-foreground tabular-nums">
                    {item.score ?? "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              Batal
            </Button>
            <Button type="submit" disabled={validCount === 0}>
              <ClipboardPaste className="size-3.5" />
              <span>Terapkan {validCount} Nilai</span>
            </Button>
          </div>
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
