"use client";

import { LocateFixed } from "lucide-react";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import { Button } from "@/components/ui/button";
import type { OptionItem } from "@/components/ui/input-option";
import type { PublicSpmbWizardFormValues } from "@/features/admissions/schemas/admission-form.schemas";

interface PublicWizardStepGuardianProps {
  locatingGps: boolean;
  onDetectLocation: () => void;
}

const RELATION_OPTIONS: OptionItem[] = [
  { value: "IBU", label: "Ibu Kandung" },
  { value: "AYAH", label: "Ayah Kandung" },
  { value: "WALI", label: "Wali" },
];

export function PublicWizardStepGuardian({
  locatingGps,
  onDetectLocation,
}: PublicWizardStepGuardianProps): React.JSX.Element {
  return (
    <div className="space-y-4">
      <FormGroup
        label="Alamat Domisili & Titik Koordinat"
        description="Untuk jalur domisili, tekan Ambil Lokasi agar jarak ke sekolah dihitung otomatis."
        columns={2}
      >
        <FormTextarea<PublicSpmbWizardFormValues>
          name="address"
          label="Alamat Tempat Tinggal Lengkap"
          placeholder="Jalan, RT/RW, Desa/Kelurahan, Kecamatan"
          rows={2}
          containerClassName="sm:col-span-2"
          required
        />
        <FormInput<PublicSpmbWizardFormValues>
          name="latitude"
          label="Lintang (Latitude)"
          placeholder="-7.xxxxxx"
        />
        <FormInput<PublicSpmbWizardFormValues>
          name="longitude"
          label="Bujur (Longitude)"
          placeholder="109.xxxxxx"
        />
        <div className="sm:col-span-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={locatingGps}
            onClick={onDetectLocation}
            className="gap-1.5 text-xs"
          >
            <LocateFixed className="size-3.5 text-primary" />
            <span>
              {locatingGps ? "Mengambil koordinat GPS..." : "Ambil Lokasi Rumah Saya (GPS)"}
            </span>
          </Button>
        </div>
      </FormGroup>

      <FormGroup label="Data Orang Tua / Wali Utama" columns={2}>
        <FormInput<PublicSpmbWizardFormValues>
          name="guardianName"
          label="Nama Orang Tua / Wali"
          placeholder="Nama lengkap sesuai KTP"
          required
        />
        <FormInputOption<PublicSpmbWizardFormValues>
          name="guardianRelation"
          label="Hubungan dengan Anak"
          options={RELATION_OPTIONS}
          searchable={false}
          required
        />
        <FormInput<PublicSpmbWizardFormValues>
          name="guardianPhone"
          label="Nomor WhatsApp / HP Aktif"
          placeholder="0812xxxxxxxx"
          inputMode="tel"
          required
        />
        <FormInput<PublicSpmbWizardFormValues>
          name="guardianEmail"
          label="Email (Opsional)"
          placeholder="nama@email.com"
          inputMode="email"
        />
        <FormInput<PublicSpmbWizardFormValues>
          name="guardianOccupation"
          label="Pekerjaan (Opsional)"
          placeholder="Contoh: Wiraswasta / PNS / Guru"
          containerClassName="sm:col-span-2"
        />
      </FormGroup>
    </div>
  );
}
