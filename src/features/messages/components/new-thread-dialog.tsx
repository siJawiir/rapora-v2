"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import type { OptionItem } from "@/components/ui/input-option";
import { SearchInput } from "@/components/ui/search-input";
import { createMessageThreadAction } from "@/features/messages/actions/messages.actions";
import { useAppAction } from "@/hooks/use-app-action";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { queryKeys } from "@/lib/query-keys";

interface NewThreadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (threadId: string) => void;
}

interface LookupStudentItem {
  id: string;
  fullName: string;
  nis: string | null;
}

const newThreadFormSchema = z.object({
  studentId: z.string(),
  subject: z.string().trim().min(3, "Subjek minimal 3 karakter.").max(140),
  body: z.string().trim().min(3, "Isi pesan minimal 3 karakter.").max(2000),
});

type NewThreadFormValues = z.infer<typeof newThreadFormSchema>;

async function fetchActiveStudents(query: string): Promise<LookupStudentItem[]> {
  const params = new URLSearchParams({ status: "ACTIVE", limit: "30" });
  if (query) params.set("q", query);
  const res = await fetch(`/api/lookup/students?${params.toString()}`);
  if (!res.ok) throw new Error("Gagal memuat daftar siswa.");
  const json = (await res.json()) as { items?: LookupStudentItem[] };
  return json.items ?? [];
}

export function NewThreadDialog({
  open,
  onOpenChange,
  onCreated,
}: NewThreadDialogProps): React.JSX.Element {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery.trim(), 250);

  const methods = useForm<NewThreadFormValues>({
    resolver: zodResolver(newThreadFormSchema),
    defaultValues: { studentId: "", subject: "", body: "" },
  });

  function handleOpenChange(nextOpen: boolean): void {
    if (!nextOpen) {
      setSearchQuery("");
      methods.reset({ studentId: "", subject: "", body: "" });
    }
    onOpenChange(nextOpen);
  }

  const { data: lookupItems = [], isFetching } = useQuery<LookupStudentItem[]>({
    queryKey: queryKeys.lookup.students(debouncedQuery, "new-thread"),
    enabled: open,
    staleTime: 30_000,
    queryFn: () => fetchActiveStudents(debouncedQuery),
  });

  const studentOptions = useMemo<OptionItem[]>(
    () =>
      lookupItems.map((s) => ({
        value: s.id,
        label: s.fullName,
        description: s.nis ? `NIS ${s.nis}` : undefined,
      })),
    [lookupItems]
  );

  const createMutation = useAppAction({
    action: createMessageThreadAction,
    refreshRouter: true,
    successMessage: "Percakapan baru dibuat.",
    onSuccess: (data) => {
      handleOpenChange(false);
      if (data?.id) onCreated(data.id);
    },
  });

  function onSubmit(values: NewThreadFormValues): void {
    createMutation.mutate({
      subject: values.subject,
      studentId: values.studentId,
      body: values.body,
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Mulai Percakapan Guru & Wali"
      description="Jika memilih siswa, akun orang tua/wali tertaut dan wali kelas otomatis ditambahkan ke percakapan."
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(onSubmit)(e)}
          className="space-y-4 pt-3"
        >
          <div className="space-y-2">
            <SearchInput
              size="sm"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Cari nama atau NIS siswa di server..."
            />
            <FormInputOption<NewThreadFormValues>
              name="studentId"
              label="Siswa Terkait (Opsional)"
              options={studentOptions}
              loading={isFetching}
              placeholder="Pilih siswa..."
              searchable
            />
          </div>

          <FormInput<NewThreadFormValues>
            name="subject"
            label="Subjek"
            placeholder="Contoh: Perkembangan tugas Matematika minggu ini"
            required
          />

          <FormTextarea<NewThreadFormValues>
            name="body"
            label="Pesan Pertama"
            placeholder="Tulis pesan Anda..."
            rows={3}
            required
          />

          <FormDialogFooter
            isSubmitting={createMutation.isPending}
            submitLabel="Kirim Pesan"
            onCancel={() => {
              handleOpenChange(false);
            }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
