"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormDialogFooter } from "@/components/forms/form-dialog-footer";
import { FormInput } from "@/components/forms/form-input";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { FormInputOption } from "@/components/forms/form-input-option";
import { Badge } from "@/components/ui/badge";
import { BaseDialog } from "@/components/ui/base-dialog";
import type { OptionItem } from "@/components/ui/input-option";
import { createAdmissionPeriodAction } from "@/features/admissions/actions/period.actions";
import { useAdmissionAction } from "@/features/admissions/hooks/use-admission-action";
import {
  createPeriodFormSchema,
  type CreatePeriodFormValues,
} from "@/features/admissions/schemas/admission-form.schemas";
import type { AdmissionSelectOption } from "@/features/admissions/types/admission.types";
import { buildDefaultTracksForLevel } from "@/features/admissions/utils/admission-helpers";
import type { EducationLevel } from "@/generated/prisma/client";

interface CreatePeriodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schoolLevel: EducationLevel;
  academicYears: AdmissionSelectOption[];
  gradeLevels: AdmissionSelectOption[];
}

const DEFAULT_YEAR = new Date().getFullYear();
const DEFAULT_OPEN_AT = new Date().toISOString().slice(0, 10);
const DEFAULT_CLOSE_AT = new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10);

export function CreatePeriodDialog({
  open,
  onOpenChange,
  schoolLevel,
  academicYears,
  gradeLevels,
}: CreatePeriodDialogProps): React.JSX.Element {
  const { isPending, run } = useAdmissionAction();

  const methods = useForm<CreatePeriodFormValues>({
    resolver: zodResolver(createPeriodFormSchema),
    defaultValues: {
      academicYearId: academicYears.at(0)?.id ?? "",
      gradeLevelId: gradeLevels.at(0)?.id ?? "",
      name: "SPMB Gelombang 1",
      slug: `spmb-${DEFAULT_YEAR}`,
      capacity: 30,
      openAt: DEFAULT_OPEN_AT,
      closeAt: DEFAULT_CLOSE_AT,
    },
  });

  useEffect(() => {
    if (!open) return;
    const defaultAy = academicYears.at(0);
    methods.reset({
      academicYearId: defaultAy?.id ?? "",
      gradeLevelId: gradeLevels.at(0)?.id ?? "",
      name: defaultAy ? `SPMB ${defaultAy.name}` : "SPMB Gelombang 1",
      slug: `spmb-${DEFAULT_YEAR}`,
      capacity: 30,
      openAt: DEFAULT_OPEN_AT,
      closeAt: DEFAULT_CLOSE_AT,
    });
  }, [open, academicYears, gradeLevels, methods]);

  const capacityValue = useWatch({ control: methods.control, name: "capacity" });
  const previewTracks = buildDefaultTracksForLevel(schoolLevel, capacityValue || 30);

  const yearOptions: OptionItem[] = academicYears.map((ay) => ({
    value: ay.id,
    label: ay.name,
    description: ay.detail,
  }));
  const gradeOptions: OptionItem[] = gradeLevels.map((gl) => ({
    value: gl.id,
    label: gl.name,
    description: gl.detail,
  }));

  function handleSubmit(values: CreatePeriodFormValues): void {
    run("create-period", () => createAdmissionPeriodAction(values), {
      successMessage: "Periode SPMB & jalur kuota otomatis berhasil dibuat.",
      errorFallback: "Gagal membuat periode SPMB.",
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  }

  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Buat Periode SPMB Baru"
      description="Jalur dan persentase kuota otomatis disesuaikan dengan jenjang sekolah."
      size="lg"
    >
      <FormProvider {...methods}>
        <form
          onSubmit={(e) => void methods.handleSubmit(handleSubmit)(e)}
          className="space-y-4 pt-3"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <FormInputOption<CreatePeriodFormValues>
              name="academicYearId"
              label="Tahun Ajaran Masuk"
              options={yearOptions}
              searchable={false}
              required
            />
            <FormInputOption<CreatePeriodFormValues>
              name="gradeLevelId"
              label="Tingkat Kelas Masuk"
              options={gradeOptions}
              searchable={false}
              required
            />
            <FormInput<CreatePeriodFormValues>
              name="name"
              label="Nama Periode"
              placeholder="Contoh: SPMB 2027/2028 Gelombang 1"
              required
            />
            <FormInput<CreatePeriodFormValues>
              name="slug"
              label="Slug Unik"
              placeholder="spmb-2027"
              required
            />
            <FormInputNumber<CreatePeriodFormValues>
              name="capacity"
              label="Total Daya Tampung"
              rightAddon="kursi"
              min={1}
              max={2000}
              thousandSeparator={false}
              fallbackValue={30}
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <FormDatePicker<CreatePeriodFormValues> name="openAt" label="Tgl Buka" required />
              <FormDatePicker<CreatePeriodFormValues> name="closeAt" label="Tgl Tutup" required />
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
            <p className="text-xs font-semibold text-foreground">
              Pratinjau Alokasi Jalur ({schoolLevel})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {previewTracks.map((t) => (
                <Badge key={t.type} variant="secondary" className="text-xs">
                  {t.name}: {t.quotaCount} kursi ({t.quotaPercent}%)
                </Badge>
              ))}
            </div>
          </div>

          <FormDialogFooter
            onCancel={() => {
              onOpenChange(false);
            }}
            submitLabel="Buat Periode SPMB"
            isSubmitting={isPending}
          />
        </form>
      </FormProvider>
    </BaseDialog>
  );
}
