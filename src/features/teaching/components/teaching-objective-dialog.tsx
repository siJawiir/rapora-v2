"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Input } from "@/components/ui/input";
import { InputNumber } from "@/components/ui/input-number";
import { InputOption } from "@/components/ui/input-option";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createTeachingObjectiveAction } from "@/features/teaching/actions/teaching.actions";

interface TeachingObjectiveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teachingAssignmentId: string;
  isK13: boolean;
}

type DomainValue = "GENERAL" | "KI3_KNOWLEDGE" | "KI4_SKILL";

export function TeachingObjectiveDialog({
  open,
  onOpenChange,
  teachingAssignmentId,
  isK13,
}: TeachingObjectiveDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [kktp, setKktp] = useState<number | null>(75);
  const [domain, setDomain] = useState<DomainValue>(
    isK13 ? "KI3_KNOWLEDGE" : "GENERAL"
  );
  const [termType, setTermType] = useState<string>("");

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    startTransition(async () => {
      const res = await createTeachingObjectiveAction({
        teachingAssignmentId,
        code,
        description,
        shortDescription,
        domain,
        kktp,
        termType: termType === "GANJIL" || termType === "GENAP" ? termType : null,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("TP/KD berhasil ditambahkan.");
      setCode("");
      setDescription("");
      setShortDescription("");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Tambah Tujuan Pembelajaran / KD"
      description="TP/KD ini akan tersedia di bank kurikulum tingkat ini dan dipakai pada asesmen serta deskripsi rapor."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Kode TP / KD</Label>
            <Input value={code} onChange={(e) => { setCode(e.target.value); }} placeholder="Mis. TP.1 / 3.1" required />
          </div>
          <div className="space-y-1.5">
            <Label>KKTP / KKM</Label>
            <InputNumber
              min={0}
              max={100}
              thousandSeparator={false}
              size="sm"
              value={kktp}
              onValueChange={setKktp}
              placeholder="75"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Semester (Opsional)</Label>
            <InputOption
              value={termType}
              onValueChange={setTermType}
              searchable={false}
              placeholder="Semua semester"
              options={[{ value: "GANJIL", label: "Ganjil" }, { value: "GENAP", label: "Genap" }]}
            />
          </div>
        </div>

        {isK13 && (
          <div className="space-y-1.5">
            <Label>Ranah Kurikulum 2013</Label>
            <InputOption
              value={domain}
              onValueChange={(val) => {
                setDomain(val === "KI4_SKILL" || val === "GENERAL" ? val : "KI3_KNOWLEDGE");
              }}
              clearable={false}
              searchable={false}
              options={[
                { value: "KI3_KNOWLEDGE", label: "KI-3 Pengetahuan" },
                { value: "KI4_SKILL", label: "KI-4 Keterampilan" },
                { value: "GENERAL", label: "Umum" },
              ]}
            />
          </div>
        )}

        <div className="space-y-1.5">
          <Label>Deskripsi Lengkap TP / KD</Label>
          <Textarea value={description} onChange={(e) => { setDescription(e.target.value); }} placeholder="Contoh: Peserta didik mampu menyelesaikan operasi pecahan..." rows={3} required />
        </div>

        <div className="space-y-1.5">
          <Label>Ringkasan untuk Deskripsi Rapor (Opsional)</Label>
          <Input value={shortDescription} onChange={(e) => { setShortDescription(e.target.value); }} placeholder="Contoh: menyelesaikan operasi pecahan berpenyebut berbeda" />
        </div>

        <FormDialogFooter isSubmitting={isPending} submitLabel="Simpan TP / KD" onCancel={() => { onOpenChange(false); }} />
      </form>
    </BaseDialog>
  );
}
