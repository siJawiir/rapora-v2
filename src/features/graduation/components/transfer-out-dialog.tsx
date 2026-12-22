"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import { BaseDialog } from "@/components/ui/base-dialog";
import type { OptionItem } from "@/components/ui/input-option";
import { SearchInput } from "@/components/ui/search-input";
import { createTransferOutAction } from "@/features/graduation/actions/transfer.actions";
import { useGraduationAction } from "@/features/graduation/hooks/use-graduation-action";
import {
  transferOutFormSchema,
  type TransferOutFormValues,
} from "@/features/graduation/schemas/graduation-form.schemas";
import type { ActiveStudentOption } from "@/features/graduation/types/graduation.types";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { queryKeys } from "@/lib/query-keys";

interface TransferOutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeStudents: ActiveStudentOption[];
}

interface LookupStudentItem {
  id: string;
  fullName: string;
  nis: string | null;
  nisn: string | null;
}

function buildDefaultTransferValues(): TransferOutFormValues {
  return {
    studentId: "",
    date: new Date().toISOString().slice(0, 10),
    otherSchool: "",
    reason: "",
    letterNumber: "",
  };
}

async function fetchActiveStudentLookup(query: string): Promise<LookupStudentItem[]> {
  const params = new URLSearchParams({ status: "ACTIVE", limit: "30" });
  if (query) params.set("q", query);
  const res = await fetch(`/api/lookup/students?${params.toString()}`);
  if (!res.ok) throw new Error("Gagal mencari siswa.");
  const json = (await res.json()) as { items?: LookupStudentItem[] };
  return json.items ?? [];
}

export function TransferOutDialog({
  open,
  onOpenChange,
  activeStudents,
}: TransferOutDialogProps): React.JSX.Element {
  const { isPending, run } = useGraduationAction();
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery.trim(), 250);

  const methods = useForm<TransferOutFormValues>({
    resolver: zodResolver(transferOutFormSchema),
    defaultValues: buildDefaultTransferValues(),
  });

  function handleDialogOpenChange(nextOpen: boolean): void {
    if (!nextOpen) {
      setSearchQuery("");
      methods.reset(buildDefaultTransferValues());
    }
    onOpenChange(nextOpen);
  }

  const { data: lookupItems = [], isFetching } = useQuery<LookupStudentItem[]>({
    queryKey: queryKeys.lookup.students(debouncedQuery, "transfer-out"),
    enabled: open,
    staleTime: 30_000,
    queryFn: () => fetchActiveStudentLookup(debouncedQuery),
  });

  const studentOptions = useMemo<OptionItem[]>(() => {
    if (lookupItems.length > 0 || debouncedQuery.length > 0) {
      return lookupItems.map((s) => ({
        value: s.id,
        label: s.fullName,
        description: `NIS ${s.nis ?? "—"} · NISN ${s.nisn ?? "—"}`,
      }));
    }
    return activeStudents.map((s) => ({
      value: s.id,
      label: s.fullName,
      description: `${s.className ?? "Tanpa Rombel"} · NIS ${s.nis ?? "—"}`,
    }));
  }, [lookupItems, debouncedQuery, activeStudents]);

  function handleSubmit(values: TransferOutFormValues): void {
    run(
      "transfer-out",
      () =>
        createTransferOutAction({
          studentId: values.studentId,
          date: values.date,
          otherSchool: values.otherSchool,
          reason: values.reason,
          letterNumber: values.letterNumber || undefined,
        }),
      {
        successMessage: (data) =>
          `Mutasi keluar tercatat (No. Surat: ${data.letterNumber}).`,
        errorFallback: "Gagal memproses mutasi keluar.",
        onSuccess: () => {
          handleDialogOpenChange(false);
        },
      }
    );
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={handleDialogOpenChange}
      title="Catat Mutasi Keluar Siswa"
      description="Status siswa menjadi pindah keluar dan surat keterangan pindah dibuat otomatis."
      size="md"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(handleSubmit)(e)}
          className="space-y-4 pt-3"
        >
          <div className="space-y-2">
            <SearchInput
              size="sm"
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Filter nama / NIS / NISN siswa di server..."
            />
            <FormInputOption<TransferOutFormValues>
              name="studentId"
              label="Pilih Siswa Aktif"
              options={studentOptions}
              loading={isFetching}
              placeholder="Pilih siswa dari hasil pencarian..."
              searchPlaceholder="Saring daftar..."
              searchable
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <FormDatePicker<TransferOutFormValues>
              name="date"
              label="Tanggal Pindah"
              required
            />
            <FormInput<TransferOutFormValues>
              name="letterNumber"
              label="Nomor Surat Pindah"
              placeholder="Otomatis jika dikosongkan"
              helperText="Kosongkan untuk nomor otomatis"
            />
          </div>

          <FormInput<TransferOutFormValues>
            name="otherSchool"
            label="Sekolah Tujuan"
            placeholder="Nama sekolah tujuan..."
            required
          />

          <FormTextarea<TransferOutFormValues>
            name="reason"
            label="Alasan Kepindahan"
            placeholder="Contoh: Mengikuti kepindahan tugas orang tua"
            rows={3}
            required
          />

          <FormDialogFooter
            onCancel={() => {
              handleDialogOpenChange(false);
            }}
            submitLabel="Proses Mutasi Keluar"
            isSubmitting={isPending}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
