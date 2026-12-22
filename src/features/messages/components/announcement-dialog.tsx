"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormSwitch } from "@/components/forms/form-switch";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { OptionItem } from "@/components/ui/input-option";
import {
  createAnnouncementAction,
  draftAnnouncementAiAction,
} from "@/features/messages/actions/messages.actions";
import {
  announcementFormSchema,
  type AnnouncementFormValues,
} from "@/features/messages/schemas/message.schemas";
import type { AnnouncementClassOption } from "@/features/messages/types/message.types";

interface AnnouncementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classes: AnnouncementClassOption[];
}

const TARGET_OPTIONS: OptionItem[] = [
  { value: "ALL", label: "Semua (Guru, Staf & Orang Tua)" },
  { value: "GUARDIANS", label: "Khusus Orang Tua & Siswa" },
  { value: "CLASS_GROUP", label: "Khusus 1 Rombel Tertentu" },
  { value: "STAFF", label: "Khusus Guru & Staf" },
];

export function AnnouncementDialog({
  open,
  onOpenChange,
  classes,
}: AnnouncementDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isDrafting, startDraftTransition] = useTransition();
  const [aiTopic, setAiTopic] = useState("");

  const methods = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementFormSchema),
    defaultValues: { title: "", body: "", target: "ALL", classGroupId: "", isPinned: false },
  });

  const targetValue = useWatch({ control: methods.control, name: "target" });
  const classGroupId = useWatch({ control: methods.control, name: "classGroupId" });

  const classOptions: OptionItem[] = classes.map((c) => ({
    value: c.id,
    label: c.name,
    description: c.gradeLevelName,
  }));

  function handleDraftAi(): void {
    const topic = aiTopic.trim();
    if (topic.length < 3) {
      toast.error("Tulis poin singkat minimal 3 karakter untuk membuat draf AI.");
      return;
    }
    const selectedClass = classes.find((c) => c.id === classGroupId);
    startDraftTransition(async () => {
      const res = await draftAnnouncementAiAction({
        topic,
        target: targetValue,
        classGroupName: targetValue === "CLASS_GROUP" ? selectedClass?.name : undefined,
      });
      if (res.serverError || !res.data) {
        toast.error(res.serverError ?? "Gagal membuat draf pengumuman.");
        return;
      }
      methods.setValue("title", res.data.title, { shouldValidate: true });
      methods.setValue("body", res.data.body, { shouldValidate: true });
      toast.success(res.data.usedAi ? "Draf pengumuman AI siap ditinjau." : "Draf template lokal siap ditinjau.");
    });
  }

  function handleSubmit(values: AnnouncementFormValues): void {
    startTransition(async () => {
      const res = await createAnnouncementAction({
        title: values.title,
        body: values.body,
        target: values.target,
        classGroupId: values.target === "CLASS_GROUP" ? values.classGroupId : undefined,
        isPinned: values.isPinned,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Pengumuman dipublikasikan & notifikasi dikirim.");
      methods.reset();
      setAiTopic("");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Buat Pengumuman Sekolah"
      description="Kirim informasi langsung ke notifikasi in-app dan beranda sesuai target audiens."
      size="md"
    >
      <FormProvider {...methods}>
        <form onSubmit={(e) => void methods.handleSubmit(handleSubmit)(e)} className="space-y-4 pt-3">
          <div className="flex flex-col gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3 sm:flex-row sm:items-center">
            <Input
              value={aiTopic}
              onChange={(e) => { setAiTopic(e.target.value); }}
              placeholder="Poin singkat: mis. Jumat outing class bawa botol minum..."
              className="h-9 bg-background text-xs"
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isDrafting}
              onClick={handleDraftAi}
              className="h-9 shrink-0 gap-1.5 text-xs"
            >
              <Sparkles className="size-3.5 text-primary" />
              <span>{isDrafting ? "Menyusun..." : "Buat Draf AI"}</span>
            </Button>
          </div>

          <FormInputOption<AnnouncementFormValues>
            name="target"
            label="Target Audiens"
            options={TARGET_OPTIONS}
            searchable={false}
            required
          />

          {targetValue === "CLASS_GROUP" && (
            <FormInputOption<AnnouncementFormValues>
              name="classGroupId"
              label="Pilih Rombel Tujuan"
              options={classOptions}
              placeholder="Cari rombel..."
              searchPlaceholder="Ketik nama rombel..."
              required
            />
          )}

          <FormInput<AnnouncementFormValues> name="title" label="Judul Pengumuman" placeholder="Contoh: Jadwal Pembagian Rapor Semester Ganjil" required />
          <FormTextarea<AnnouncementFormValues> name="body" label="Isi Pengumuman" placeholder="Tuliskan isi pengumuman secara jelas..." rows={4} required />
          <FormSwitch<AnnouncementFormValues> name="isPinned" label="Sematkan di bagian paling atas" description="Tampilkan pengumuman ini lebih dulu pada beranda." />

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel="Terbitkan Pengumuman"
            onCancel={() => { onOpenChange(false); }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
