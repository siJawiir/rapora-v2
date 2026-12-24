"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormInput } from "@/components/forms/form-input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PublicWizardTrackPicker } from "@/features/admissions/components/public/public-wizard-track-picker";
import type { PublicSpmbWizardFormValues } from "@/features/admissions/schemas/admission-form.schemas";
import type { PublicSpmbPeriodOption } from "@/features/admissions/types/admission.types";
import { evaluateAgeEligibility } from "@/features/admissions/utils/admission-helpers";
import type { EducationLevel } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";

interface PublicWizardStepBioProps {
  schoolLevel: EducationLevel;
  period: PublicSpmbPeriodOption;
}

const GENDER_ITEMS = [
  { value: "L" as const, label: "Laki-laki" },
  { value: "P" as const, label: "Perempuan" },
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
      <PublicWizardTrackPicker period={period} />

      <Card padding="none" className="space-y-4 p-4 sm:p-5">
        <div>
          <h2 className="text-sm font-bold text-foreground">Biodata Calon Murid</h2>
          <p className="text-xs text-muted-foreground">
            Isi sesuai Akta Kelahiran atau Kartu Keluarga (KK).
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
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
            helperText="Data NIK dienkripsi aman."
            required
          />

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-foreground">
              Jenis Kelamin <span className="text-destructive">*</span>
            </span>
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <div className="grid grid-cols-2 gap-2">
                  {GENDER_ITEMS.map((opt) => {
                    const active = field.value === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          field.onChange(opt.value);
                        }}
                        className={cn(
                          "h-10 cursor-pointer rounded-full border text-xs font-semibold transition-all",
                          active
                            ? "border-primary bg-primary-solid text-white shadow-2xs"
                            : "border-border bg-muted/30 text-foreground hover:border-primary/40"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}
            />
          </div>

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

          {ageEval ? (
            <div className="sm:col-span-2">
              <Badge
                variant={ageEval.eligible ? "success" : "warning"}
                className="h-auto w-full justify-start rounded-[16px] px-3.5 py-2 text-left text-xs font-medium whitespace-normal"
              >
                {ageEval.message}
              </Badge>
            </div>
          ) : null}

          <FormInput<PublicSpmbWizardFormValues>
            name="nisn"
            label="NISN (Bila Ada)"
            placeholder="10 digit NISN"
            inputMode="numeric"
          />

          <FormInput<PublicSpmbWizardFormValues>
            name="previousSchool"
            label="Asal Sekolah / KB"
            placeholder="Opsional"
          />

          {selectedTrack?.type === "ACHIEVEMENT" ? (
            <FormInput<PublicSpmbWizardFormValues>
              name="achievementScore"
              label="Skor / Poin Prestasi"
              placeholder="Contoh: 92.5"
              inputMode="decimal"
              containerClassName="sm:col-span-2"
            />
          ) : null}
        </div>
      </Card>
    </div>
  );
}
