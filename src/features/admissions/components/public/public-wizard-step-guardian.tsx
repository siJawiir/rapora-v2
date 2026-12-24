"use client";

import { Controller, useFormContext, useWatch } from "react-hook-form";
import { FormInput } from "@/components/forms/form-input";
import { FormTextarea } from "@/components/forms/form-textarea";
import { GoogleMapsLocationPicker } from "@/components/shared/google-maps-location-picker";
import { Card } from "@/components/ui/card";
import type { PublicSpmbWizardFormValues } from "@/features/admissions/schemas/admission-form.schemas";
import type { LatLngPoint } from "@/lib/google-maps-url";
import { cn } from "@/lib/utils";

interface PublicWizardStepGuardianProps {
  schoolLocation: (LatLngPoint & { name: string }) | null;
  locatingGps: boolean;
  onDetectLocation: () => void;
  onSetCoordinates: (lat: number, lng: number, formattedAddress?: string) => void;
  onClearCoordinates: () => void;
}

const RELATION_ITEMS = [
  { value: "IBU" as const, label: "Ibu" },
  { value: "AYAH" as const, label: "Ayah" },
  { value: "WALI" as const, label: "Wali" },
];

export function PublicWizardStepGuardian({
  schoolLocation,
  locatingGps,
  onDetectLocation,
  onSetCoordinates,
  onClearCoordinates,
}: PublicWizardStepGuardianProps): React.JSX.Element {
  const { control } = useFormContext<PublicSpmbWizardFormValues>();
  const latitude = useWatch({ control, name: "latitude" });
  const longitude = useWatch({ control, name: "longitude" });

  return (
    <div className="space-y-4">
      <Card padding="none" className="space-y-4 p-4 sm:p-5">
        <div>
          <h2 className="text-sm font-bold text-foreground">Lokasi Rumah &amp; Alamat Domisili</h2>
          <p className="text-xs text-muted-foreground">
            Tandai lokasi rumah langsung di Google Maps agar jarak ke sekolah terhitung otomatis.
          </p>
        </div>

        <GoogleMapsLocationPicker
          latitude={latitude}
          longitude={longitude}
          schoolLocation={schoolLocation}
          locatingGps={locatingGps}
          onDetectGps={onDetectLocation}
          onSelectLocation={onSetCoordinates}
          onClearLocation={onClearCoordinates}
        />

        <FormTextarea<PublicSpmbWizardFormValues>
          name="address"
          label="Alamat Tempat Tinggal Lengkap"
          placeholder="Nama jalan, RT/RW, Desa/Kelurahan, Kecamatan"
          rows={2}
          required
        />
      </Card>

      <Card padding="none" className="space-y-4 p-4 sm:p-5">
        <div>
          <h2 className="text-sm font-bold text-foreground">Data Orang Tua / Wali Utama</h2>
          <p className="text-xs text-muted-foreground">
            Nomor WhatsApp digunakan untuk informasi verifikasi dan hasil seleksi.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <FormInput<PublicSpmbWizardFormValues>
            name="guardianName"
            label="Nama Orang Tua / Wali"
            placeholder="Nama lengkap sesuai KTP"
            required
          />

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-foreground">
              Hubungan dengan Anak <span className="text-destructive">*</span>
            </span>
            <Controller
              control={control}
              name="guardianRelation"
              render={({ field }) => (
                <div className="grid grid-cols-3 gap-2">
                  {RELATION_ITEMS.map((opt) => {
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
        </div>
      </Card>
    </div>
  );
}
