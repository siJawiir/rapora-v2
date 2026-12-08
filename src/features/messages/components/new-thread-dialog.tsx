"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Input } from "@/components/ui/input";
import { InputOption } from "@/components/ui/input-option";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createMessageThreadAction } from "@/features/messages/actions/messages.actions";
import type { ThreadStudentOption } from "@/features/messages/types/message.types";

interface NewThreadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  students: ThreadStudentOption[];
  onCreated: (threadId: string) => void;
}

export function NewThreadDialog({
  open,
  onOpenChange,
  students,
  onCreated,
}: NewThreadDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [studentId, setStudentId] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const studentOptions = useMemo(
    () =>
      students.map((s) => ({
        value: s.id,
        label: s.fullName,
        description: s.nis ? `NIS ${s.nis}` : undefined,
      })),
    [students]
  );

  function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    startTransition(async () => {
      const res = await createMessageThreadAction({ subject, studentId, body });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Percakapan baru dibuat.");
      setSubject("");
      setBody("");
      setStudentId("");
      onOpenChange(false);
      if (res.data?.id) onCreated(res.data.id);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Mulai Percakapan Guru & Wali"
      description="Jika memilih siswa, akun orang tua/wali tertaut dan wali kelas otomatis ditambahkan ke percakapan."
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-4">
        <div className="space-y-1.5">
          <Label>Siswa Terkait (Opsional)</Label>
          <InputOption value={studentId} onValueChange={setStudentId} options={studentOptions} placeholder="Pilih siswa..." />
        </div>
        <div className="space-y-1.5">
          <Label>Subjek</Label>
          <Input value={subject} onChange={(e) => { setSubject(e.target.value); }} placeholder="Contoh: Perkembangan tugas Matematika minggu ini" required />
        </div>
        <div className="space-y-1.5">
          <Label>Pesan Pertama</Label>
          <Textarea value={body} onChange={(e) => { setBody(e.target.value); }} rows={3} required />
        </div>
        <FormDialogFooter isSubmitting={isPending} submitLabel="Kirim Pesan" onCancel={() => { onOpenChange(false); }} />
      </form>
    </BaseDialog>
  );
}
