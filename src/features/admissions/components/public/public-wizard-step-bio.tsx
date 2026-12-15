"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import type { OptionItem } from "@/components/ui/input-option";
import type { PublicSpmbWizardFormValues } from "@/features/admissions/schemas/admission-form.schemas";
import type { PublicSpmbPeriodOption } from "@/features/admissions/types/admission.types";
import { evaluateAgeEligibility } from "@/features/admissions/utils/admission-helpers";
import type { EducationLevel } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";

interface PublicWizardStepBioProps {
  schoolLevel: EducationLevel;
  period: PublicSpmbPeriodOption;
}

const GENDER_OPTIONS: OptionItem[] = [
  { value: "L", label: "Laki-laki" },
  { value: "P", label: "Perempuan" },
];

export function PublicWizardStepBio({
  schoolLevel,
  period,
}: PublicWizardStepBioProps): React.JSX.Element {
  const { control } = useFormContext<PublicSpmbWizardFormValues>();
  const birthDateStr = useWatch({ control, name: "birthDate" });
  const selectedTrackId = useWatch({ control, name: "trackId" });
  const selectedTrack = period.tracks.find((t) => t.id === selectedTrackId);

  const refYear = Number(period.openAt.slice(0, 4)) || new Date().getFullYear();
  const ageEval =
    birthDateStr.length >= 8
      ? evaluateAgeEligibility(schoolLevel, new Date(`${birthDateStr}T00:00:00.000Z`), refYear)
      : null;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-xs font-bold text-foreground">Pilih Jalur Pendaftaran *</p>
        <Controller
          control={control}
          name="trackId"
          render={({ field }) => (
            <div className="grid gap-2 sm:grid-cols-2">
              {period.tracks.map((track) => {
                const active = field.value === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      field.onChange(track.id);
                    }}
                    className={cn(
                      "rounded-xl border p-3 text-left transition-all",
                      active
                        ? "border-primary bg-primary/8 ring-2 ring-primary/20"
                        : "border-border bg-card hover:bg-muted/40"
                    )}
                  >
                    <p className="text-xs font-bold text-foreground">{track.name}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                      Kuota {track.quotaCount} kursi · {track.submittedCount} pendaftar
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        />
      </div>

      <FormGroup label="Biodata Calon Murid" columns={2}>
        <FormInput<PublicSpmbWizardFormValues>
          name="fullName"
          label="Nama Lengkap Anak"
          placeholder="Sesuai Akta Kelahiran / KK"
          containerClassName="sm:col-span-2"
          required
        />
        <FormInput<PublicSpmbWizardFormValues>
          name="nik"
          label="NIK Anak (16 Digit)"
          placeholder="Contoh: 3301xxxxxxxxxxxx"
          inputMode="numeric"
          maxLength={16}
          helperText="Terenkripsi aman di server sekolah."
          required
        />
        <FormInputOption<PublicSpmbWizardFormValues>
          name="gender"
          label="Jenis Kelamin"
          options={GENDER_OPTIONS}
          searchable={false}
          required
        />
        <FormInput<PublicSpmbWizardFormValues>
          name="birthPlace"
          label="Tempat Lahir"
          placeholder="Kota / Kabupaten"
          required
        />
        <FormDatePicker<PublicSpmbWizardFormValues>
          name="birthDate"
          label="Tanggal Lahir"
          required
        />
        {ageEval && (
          <div
            className={cn(
              "rounded-lg px-3 py-2 text-xs sm:col-span-2",
              ageEval.eligible
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "bg-amber-500/10 text-amber-800 dark:text-amber-300"
            )}
          >
            {ageEval.message}
          </div>
        )}
        <FormInput<PublicSpmbWizardFormValues>
          name="nisn"
          label="NISN (Bila Ada)"
          placeholder="10 digit NISN"
          inputMode="numeric"
        />
        <FormInput<PublicSpmbWizardFormValues>
          name="previousSchool"
          label="Asal Sekolah / KB Sebelumnya"
          placeholder="Opsional"
        />
        {selectedTrack?.type === "ACHIEVEMENT" && (
          <FormInput<PublicSpmbWizardFormValues>
            name="achievementScore"
            label="Skor / Poin Prestasi"
            placeholder="Contoh: 92.5"
            inputMode="decimal"
            containerClassName="sm:col-span-2"
          />
        )}
      </FormGroup>
    </div>
  );
}
