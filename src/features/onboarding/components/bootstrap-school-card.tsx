"use client";

import {
  ArrowRight,
  Building2,
  CalendarRange,
  MapPin,
  School,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { Controller, useFormContext } from "react-hook-form";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { LevelSelectorGrid } from "@/features/onboarding/components/level-selector-grid";
import type { BootstrapSchoolInput } from "@/features/onboarding/schemas/onboarding.schemas";

const OWNERSHIP_OPTIONS = [
  { value: "SWASTA", label: "Swasta" },
  { value: "NEGERI", label: "Negeri" },
];

const CURRICULUM_OPTIONS = [
  { value: "KURIKULUM_NASIONAL", label: "Kurikulum Nasional (Merdeka / 2025)" },
  { value: "KURIKULUM_2013", label: "Kurikulum 2013 (KI-1 s.d. KI-4)" },
];

export function BootstrapSchoolCard({
  isPending,
}: {
  isPending: boolean;
}): React.JSX.Element {
  const { control } = useFormContext<BootstrapSchoolInput>();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <School className="size-4 text-primary" />
          <span>2. Identitas Sekolah &amp; Preset Kurikulum</span>
        </CardTitle>
        <CardDescription>
          Sistem otomatis menyiapkan Tingkat/Fase, Master Mapel, dan Kebijakan
          Penilaian awal yang bebas Anda ubah kapan saja.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <FormGroup label="Identitas Satuan Pendidikan">
          <FormInput<BootstrapSchoolInput>
            name="schoolName"
            label="Nama Sekolah / Madrasah"
            placeholder="Contoh: SDIT Harapan Bangsa"
            leftIcon={<Building2 className="size-4" />}
            containerClassName="sm:col-span-2"
            required
          />
          <FormInputOption<BootstrapSchoolInput>
            name="ownership"
            label="Status"
            options={OWNERSHIP_OPTIONS}
            required
          />
          <FormInput<BootstrapSchoolInput>
            name="npsn"
            label="NPSN (Opsional)"
            placeholder="12345678"
          />
        </FormGroup>

        <div className="space-y-2">
          <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Jenjang Satuan Pendidikan
          </Label>
          <Controller
            control={control}
            name="level"
            render={({ field }) => (
              <LevelSelectorGrid
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>

        <FormGroup label="Kurikulum &amp; Lokasi Sekolah">
          <FormInputOption<BootstrapSchoolInput>
            name="curriculumType"
            label="Kurikulum Awal"
            options={CURRICULUM_OPTIONS}
            required
          />
          <FormInput<BootstrapSchoolInput>
            name="academicYearName"
            label="Tahun Ajaran Aktif"
            placeholder="2026/2027"
            leftIcon={<CalendarRange className="size-4" />}
            required
          />
          <FormInput<BootstrapSchoolInput>
            name="city"
            label="Kota / Kabupaten (Opsional)"
            placeholder="Contoh: Kota Bandung"
          />
          <FormInput<BootstrapSchoolInput>
            name="address"
            label="Alamat Lengkap Sekolah"
            placeholder="Jl. Pendidikan No. 10"
            leftIcon={<MapPin className="size-4" />}
            required
          />
        </FormGroup>

        <div className="flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-emerald-600" />
            <span>
              Halaman ini otomatis terkunci setelah sekolah pertama dibuat.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" render={<Link href="/login" />}>
              Sudah punya akun? Masuk
            </Button>
            <Button type="submit" disabled={isPending}>
              <span>
                {isPending ? "Menyiapkan Sekolah..." : "Buat Sekolah & Masuk"}
              </span>
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
