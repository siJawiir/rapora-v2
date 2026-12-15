"use client";

import { CheckCircle2 } from "lucide-react";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { FormSwitch } from "@/components/forms/form-switch";
import { Badge } from "@/components/ui/badge";
import { RolloverPreviewCard } from "@/features/graduation/components/rollover-preview-card";
import type { RolloverStepNumber } from "@/features/graduation/components/rollover-stepper-header";
import type { RolloverFormValues } from "@/features/graduation/schemas/graduation-form.schemas";
import type { RolloverPreviewData } from "@/features/graduation/types/graduation.types";

interface RolloverStepFieldsProps {
  step: RolloverStepNumber;
  preview: RolloverPreviewData;
  targetYearName: string;
  activeFlags: string[];
}

export function RolloverStepFields({
  step,
  preview,
  targetYearName,
  activeFlags,
}: RolloverStepFieldsProps): React.JSX.Element {
  if (step === 1) {
    return (
      <FormGroup
        label="Identitas Tahun Ajaran Baru"
        description="Tentukan nama tahun ajaran dan rentang tahun akademik baru."
        columns={2}
      >
        <FormInput<RolloverFormValues>
          name="newYearName"
          label="Nama Tahun Ajaran Baru"
          placeholder="2027/2028"
          containerClassName="sm:col-span-2"
          required
        />
        <FormInputNumber<RolloverFormValues>
          name="startYear"
          label="Tahun Mulai"
          min={2020}
          max={2100}
          thousandSeparator={false}
          fallbackValue={preview.suggestedStartYear}
          required
        />
        <FormInputNumber<RolloverFormValues>
          name="endYear"
          label="Tahun Selesai"
          min={2021}
          max={2101}
          thousandSeparator={false}
          fallbackValue={preview.suggestedEndYear}
          required
        />
      </FormGroup>
    );
  }

  if (step === 2) {
    return (
      <div className="grid gap-2.5 sm:grid-cols-2">
        <FormSwitch<RolloverFormValues>
          name="copyClassGroups"
          label="Salin Master Rombel"
          description="Buat ulang rombel beserta wali kelas untuk tahun ajaran baru."
        />
        <FormSwitch<RolloverFormValues>
          name="copyTeachingAssignments"
          label="Salin Penugasan Mengajar"
          description="Teruskan mapping guru dan mapel ke rombel tahun baru."
        />
        <FormSwitch<RolloverFormValues>
          name="enrollPromotedStudents"
          label="Tempatkan Siswa Naik Kelas"
          description="Daftarkan siswa dengan keputusan kenaikan final ke rombel tujuan."
        />
        <FormSwitch<RolloverFormValues>
          name="activateNewYear"
          label="Langsung Aktifkan Tahun Baru"
          description="Jadikan tahun baru sebagai tahun aktif (menutup tahun lama)."
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <RolloverPreviewCard preview={preview} targetYearName={targetYearName} />
      <div className="rounded-xl border border-border bg-background p-3.5">
        <p className="mb-2 text-xs font-semibold text-foreground">
          Opsi Rollover Terpilih
        </p>
        <div className="flex flex-wrap gap-1.5">
          {activeFlags.length === 0 ? (
            <span className="text-xs text-muted-foreground">
              Hanya membuat Tahun Ajaran &amp; Semester kosong.
            </span>
          ) : (
            activeFlags.map((flag) => (
              <Badge key={flag} variant="secondary" className="gap-1 text-xs">
                <CheckCircle2 className="size-3 text-emerald-600" />
                <span>{flag}</span>
              </Badge>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
