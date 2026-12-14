"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { InputOption } from "@/components/ui/input-option";
import { Label } from "@/components/ui/label";
import { copyObjectivesAction } from "@/features/settings/actions/grade-subject.actions";

interface CopyObjectivesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjectId: string;
  subjectName: string;
  targetGradeLevelId: string;
  targetGradeLevelName: string;
  gradeLevels: { id: string; name: string; phase: string }[];
}

export function CopyObjectivesDialog({
  open,
  onOpenChange,
  subjectId,
  subjectName,
  targetGradeLevelId,
  targetGradeLevelName,
  gradeLevels,
}: CopyObjectivesDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const otherLevels = gradeLevels.filter((g) => g.id !== targetGradeLevelId);
  const [fromLevelId, setFromLevelId] = useState(otherLevels[0]?.id ?? "");

  const options = otherLevels.map((g) => ({
    value: g.id,
    label: `${g.name} (Fase ${g.phase})`,
  }));

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (!fromLevelId) {
      toast.error("Pilih tingkat sumber terlebih dahulu.");
      return;
    }
    startTransition(async () => {
      const res = await copyObjectivesAction({
        subjectId,
        fromGradeLevelId: fromLevelId,
        toGradeLevelId: targetGradeLevelId,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      const count = res.data?.copiedCount ?? 0;
      toast.success(
        count > 0
          ? `${count} TP/KD ${subjectName} disalin ke ${targetGradeLevelName}.`
          : "Seluruh kode TP/KD dari tingkat sumber sudah ada."
      );
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Salin TP/KD ${subjectName}`}
      description={`Menyalin daftar TP/KD aktif menuju tingkat ${targetGradeLevelName}.`}
      size="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold">Salin dari Tingkat</Label>
          <InputOption
            value={fromLevelId}
            onValueChange={setFromLevelId}
            options={options}
            searchable={false}
            clearable={false}
            placeholder="Pilih tingkat sumber..."
          />
        </div>

        <FormDialogFooter
          isSubmitting={isPending}
          submitLabel="Salin TP / KD"
          onCancel={() => { onOpenChange(false); }}
        />
      </form>
    </BaseDialog>
  );
}
