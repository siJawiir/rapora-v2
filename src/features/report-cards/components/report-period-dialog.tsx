"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { BaseDialog } from "@/components/ui/base-dialog";
import { createReportPeriodAction } from "@/features/report-cards/actions/report-period.actions";
import {
  createReportPeriodSchema,
  type CreateReportPeriodFormValues,
} from "@/features/report-cards/schemas/report-card.schemas";

interface ReportPeriodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  termId: string;
  termName: string;
  defaultCity: string;
}

const PERIOD_TYPE_OPTIONS = [
  { value: "MID_TERM", label: "Tengah Semester (PTS/STS)" },
  { value: "END_TERM", label: "Akhir Semester (PAS/SAS)" },
  { value: "END_YEAR", label: "Akhir Tahun (PAT/SAT)" },
];

function getTodayKey(): string {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

function buildSuggestedName(
  type: CreateReportPeriodFormValues["type"],
  termName: string
): string {
  if (type === "MID_TERM") return `Rapor Tengah Semester ${termName}`;
  if (type === "END_YEAR") return `Rapor Akhir Tahun ${termName}`;
  return `Rapor Akhir Semester ${termName}`;
}

export function ReportPeriodDialog({
  open,
  onOpenChange,
  termId,
  termName,
  defaultCity,
}: ReportPeriodDialogProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const methods = useForm<CreateReportPeriodFormValues>({
    resolver: zodResolver(createReportPeriodSchema),
    defaultValues: {
      termId,
      type: "END_TERM",
      name: buildSuggestedName("END_TERM", termName),
      inputStart: getTodayKey(),
      inputEnd: getTodayKey(),
      issueDate: getTodayKey(),
      issuePlace: defaultCity || "Indonesia",
    },
  });

  useEffect(() => {
    if (!open) return;
    methods.reset({
      termId,
      type: "END_TERM",
      name: buildSuggestedName("END_TERM", termName),
      inputStart: getTodayKey(),
      inputEnd: getTodayKey(),
      issueDate: getTodayKey(),
      issuePlace: defaultCity || "Indonesia",
    });
  }, [open, termId, termName, defaultCity, methods]);

  function onSubmit(values: CreateReportPeriodFormValues): void {
    startTransition(async () => {
      const res = await createReportPeriodAction(values);
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Periode rapor berhasil dibuka.");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Buka Periode Rapor"
      description="Tentukan periode penilaian rapor, jendela pengisian nilai, dan tanggal pembagian."
      size="lg"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => { void methods.handleSubmit(onSubmit)(e); }}
          className="space-y-4 pt-3"
        >
          <FormGroup label="Identitas Periode">
            <FormInputOption<CreateReportPeriodFormValues>
              name="type"
              label="Jenis Rapor"
              options={PERIOD_TYPE_OPTIONS}
              clearable={false}
              searchable={false}
              onValueChange={(next) => {
                if (!methods.formState.dirtyFields.name) {
                  const nextType =
                    next === "MID_TERM" || next === "END_YEAR" ? next : "END_TERM";
                  methods.setValue("name", buildSuggestedName(nextType, termName));
                }
              }}
              required
            />
            <FormInput<CreateReportPeriodFormValues>
              name="issuePlace"
              label="Tempat Terbit (Kota)"
              placeholder="Contoh: Bandung"
              required
            />
            <FormInput<CreateReportPeriodFormValues>
              name="name"
              label="Nama Periode Rapor"
              containerClassName="sm:col-span-2"
              required
            />
          </FormGroup>

          <FormGroup label="Jadwal Input & Pembagian">
            <FormDatePicker<CreateReportPeriodFormValues>
              name="inputStart"
              label="Mulai Input Nilai"
              clearable={false}
              required
            />
            <FormDatePicker<CreateReportPeriodFormValues>
              name="inputEnd"
              label="Batas Akhir Input"
              clearable={false}
              required
            />
            <FormDatePicker<CreateReportPeriodFormValues>
              name="issueDate"
              label="Tanggal Pembagian Rapor"
              clearable={false}
              containerClassName="sm:col-span-2"
              required
            />
          </FormGroup>

          <FormDialogFooter
            isSubmitting={isPending}
            submitLabel="Buka Periode Rapor"
            onCancel={() => { onOpenChange(false); }}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
