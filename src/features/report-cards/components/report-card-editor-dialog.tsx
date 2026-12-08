"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { updateReportCardDetailsAction } from "@/features/report-cards/actions/report-compile.actions";
import { generateHomeroomNoteAiAction } from "@/features/report-cards/actions/report-workflow.actions";
import { ReportHomeroomNoteFields } from "@/features/report-cards/components/report-homeroom-note-fields";
import { ReportSubjectDescriptionsEditor } from "@/features/report-cards/components/report-subject-descriptions-editor";
import type { ReportCardItem } from "@/features/report-cards/types/report-card.types";

interface ReportCardEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card: ReportCardItem;
}

export function ReportCardEditorDialog({
  open,
  onOpenChange,
  card,
}: ReportCardEditorDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isGenerating, startAi] = useTransition();
  const [homeroomNote, setHomeroomNote] = useState(card.homeroomNote ?? "");
  const [sickDays, setSickDays] = useState<number | null>(card.sickDays ?? 0);
  const [permitDays, setPermitDays] = useState<number | null>(card.permitDays ?? 0);
  const [absentDays, setAbsentDays] = useState<number | null>(card.absentDays ?? 0);
  const [descMap, setDescMap] = useState<Partial<Record<string, string>>>(() => {
    const map: Partial<Record<string, string>> = {};
    for (const s of card.subjects) map[s.id] = s.description ?? "";
    return map;
  });

  function handleGenerateAi(): void {
    startAi(async () => {
      const res = await generateHomeroomNoteAiAction({ reportCardId: card.id });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.data?.note) {
        setHomeroomNote(res.data.note);
        toast.success("Draf catatan wali kelas dibuat. Silakan tinjau sebelum menyimpan.");
      }
    });
  }

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateReportCardDetailsAction({
        reportCardId: card.id,
        homeroomNote,
        sickDays: Math.max(0, sickDays ?? 0),
        permitDays: Math.max(0, permitDays ?? 0),
        absentDays: Math.max(0, absentDays ?? 0),
        subjectDescriptions: card.subjects.map((s) => ({
          id: s.id,
          description: descMap[s.id] ?? "",
        })),
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(`Rapor ${card.fullName} diperbarui.`);
      onOpenChange(false);
      router.refresh();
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
      <form onSubmit={handleSubmit} className="space-y-4 pt-3">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ReportHomeroomNoteFields
              homeroomNote={homeroomNote}
              sickDays={sickDays}
              permitDays={permitDays}
              absentDays={absentDays}
              isGenerating={isGenerating}
              onChangeNote={setHomeroomNote}
              onChangeSickDays={setSickDays}
              onChangePermitDays={setPermitDays}
              onChangeAbsentDays={setAbsentDays}
              onGenerateAi={handleGenerateAi}
            />
          </div>

          <div className="lg:col-span-7">
            <ReportSubjectDescriptionsEditor
              subjects={card.subjects}
              descMap={descMap}
              onChangeDesc={(id, value) => {
                setDescMap((prev) => ({ ...prev, [id]: value }));
              }}
            />
          </div>
        </div>

        <FormDialogFooter
          isSubmitting={isPending}
          submitLabel="Simpan Rapor"
          onCancel={() => { onOpenChange(false); }}
        />
      </form>
    </BaseDialog>
  );
}
