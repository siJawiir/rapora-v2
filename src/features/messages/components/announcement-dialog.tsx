"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Input } from "@/components/ui/input";
import { InputOption } from "@/components/ui/input-option";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { createAnnouncementAction } from "@/features/messages/actions/messages.actions";
import type { AnnouncementTarget } from "@/features/messages/types/message.types";

interface AnnouncementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AnnouncementDialog({
  open,
  onOpenChange,
}: AnnouncementDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [target, setTarget] = useState<AnnouncementTarget>("ALL");
  const [isPinned, setIsPinned] = useState(false);

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    startTransition(async () => {
      const res = await createAnnouncementAction({ title, body, target, isPinned });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Pengumuman dipublikasikan.");
      setTitle("");
      setBody("");
      setIsPinned(false);
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Buat Pengumuman Sekolah"
      description="Informasi langsung tampil pada Beranda Staf maupun Portal Orang Tua sesuai target audiens."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-4">
        <div className="space-y-1.5">
          <Label>Judul Pengumuman</Label>
          <Input value={title} onChange={(e) => { setTitle(e.target.value); }} placeholder="Contoh: Jadwal Pembagian Rapor Semester Ganjil" required />
        </div>

        <div className="space-y-1.5">
          <Label>Target Audiens</Label>
          <InputOption
            value={target}
            onValueChange={(v) => {
              const next: AnnouncementTarget =
                v === "STAFF" || v === "GUARDIANS" ? v : "ALL";
              setTarget(next);
            }}
            clearable={false}
            searchable={false}
            options={[
              { value: "ALL", label: "Semua (Guru, Staf & Orang Tua)" },
              { value: "GUARDIANS", label: "Khusus Orang Tua & Siswa" },
              { value: "STAFF", label: "Khusus Guru & Staf" },
            ]}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Isi Pengumuman</Label>
          <Textarea value={body} onChange={(e) => { setBody(e.target.value); }} rows={4} required />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3 py-2.5">
          <span className="text-xs font-medium text-foreground">Sematkan di bagian paling atas</span>
          <Switch checked={isPinned} onCheckedChange={setIsPinned} />
        </div>

        <FormDialogFooter isSubmitting={isPending} submitLabel="Terbitkan Pengumuman" onCancel={() => { onOpenChange(false); }} />
      </form>
    </BaseDialog>
  );
}
