"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { InputOption } from "@/components/ui/input-option";
import { Label } from "@/components/ui/label";
import { copyGradeSubjectsAction } from "@/features/settings/actions/grade-subject.actions";

interface CopyGradeSubjectsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  academicYearId: string;
  targetGradeLevelId: string;
  targetGradeLevelName: string;
  sourceLevels: { id: string; name: string; count: number }[];
}

export function CopyGradeSubjectsDialog({
  open,
  onOpenChange,
  academicYearId,
  targetGradeLevelId,
  targetGradeLevelName,
  sourceLevels,
}: CopyGradeSubjectsDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [fromId, setFromId] = useState(sourceLevels[0]?.id ?? "");

  const options = sourceLevels.map((l) => ({
    value: l.id,
    label: `${l.name} (${l.count} mapel)`,
  }));

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (!fromId) {
      toast.error("Pilih tingkat sumber terlebih dahulu.");
      return;
    }
    startTransition(async () => {
      const res = await copyGradeSubjectsAction({
        academicYearId,
        fromGradeLevelId: fromId,
        toGradeLevelId: targetGradeLevelId,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      const count = res.data?.copiedCount ?? 0;
      toast.success(
        count > 0
          ? `${count} mapel berhasil disalin ke ${targetGradeLevelName}.`
          : "Seluruh mapel dari tingkat sumber sudah ada."
      );
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Salin Struktur ke ${targetGradeLevelName}`}
      description="Menyalin daftar mapel, kebijakan nilai, KKTP, dan jam dari tingkat lain tanpa menimpa mapel yang sudah ada."
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">Ambil Struktur dari Tingkat</Label>
          <InputOption
            value={fromId}
            onValueChange={setFromId}
            options={options}
            searchable={false}
            clearable={false}
            placeholder="Pilih tingkat sumber..."
          />
        </div>

        <FormDialogFooter
          isSubmitting={isPending}
          submitLabel="Salin Struktur"
          onCancel={() => { onOpenChange(false); }}
        />
      </form>
    </BaseDialog>
  );
}
