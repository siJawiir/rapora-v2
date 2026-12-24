"use client";

import { CheckCircle2, MapPin, Pencil } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type {
  UploadedDocFile,
  WizardStepNumber,
} from "@/features/admissions/hooks/use-public-spmb-wizard";
import type { PublicSpmbWizardFormValues } from "@/features/admissions/schemas/admission-form.schemas";
import { calculateDistanceMeters } from "@/features/admissions/selection-engine";
import type { PublicSpmbPeriodOption } from "@/features/admissions/types/admission.types";
import { maskNikDisplay } from "@/features/admissions/utils/admission-helpers";
import { formatDistanceMeters, type LatLngPoint } from "@/lib/google-maps-url";

interface PublicWizardStepReviewProps {
  period: PublicSpmbPeriodOption;
  schoolLocation: (LatLngPoint & { name: string }) | null;
  uploadedDocs: Record<string, UploadedDocFile>;
  onJumpStep: (step: WizardStepNumber) => void;
}

export function PublicWizardStepReview({
  period,
  schoolLocation,
  uploadedDocs,
  onJumpStep,
}: PublicWizardStepReviewProps): React.JSX.Element {
  const { control } = useFormContext<PublicSpmbWizardFormValues>();
  const values = useWatch({ control });
  const track = period.tracks.find((t) => t.id === values.trackId);
  const docs = Object.values(uploadedDocs);

  const hasCoords = Boolean(values.latitude && values.longitude);
  const distanceMeters =
    hasCoords && schoolLocation
      ? calculateDistanceMeters(
          schoolLocation.lat,
          schoolLocation.lng,
          Number(values.latitude),
          Number(values.longitude)
        )
      : null;

  return (
    <Card padding="none" className="divide-y divide-border/70 overflow-hidden">
      <div className="px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-bold text-foreground">Tinjau Data Sebelum Mengirim</h2>
        <p className="text-xs text-muted-foreground">
          Pastikan biodata, lokasi rumah, nomor WhatsApp, dan berkas sudah sesuai.
        </p>
      </div>

      <div className="space-y-1.5 px-4 py-3.5 text-xs sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-foreground">1. Jalur &amp; Biodata Anak</span>
          <Button type="button" size="xs" variant="outline" onClick={() => { onJumpStep(1); }}>
            <Pencil className="size-3" />
            <span>Ubah</span>
          </Button>
        </div>
        <p className="text-muted-foreground">
          Jalur: <strong className="text-foreground">{track?.name ?? "—"}</strong>
        </p>
        <p className="text-muted-foreground">
          Nama: <strong className="text-foreground">{values.fullName}</strong> (
          {values.gender === "P" ? "Perempuan" : "Laki-laki"})
        </p>
        <p className="text-muted-foreground tabular-nums">
          NIK: <span className="font-mono text-foreground">{maskNikDisplay(values.nik ?? "")}</span> · TTL:{" "}
          <span className="text-foreground">{values.birthPlace}, {values.birthDate}</span>
        </p>
      </div>

      <div className="space-y-1.5 px-4 py-3.5 text-xs sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-foreground">2. Lokasi &amp; Wali</span>
          <Button type="button" size="xs" variant="outline" onClick={() => { onJumpStep(2); }}>
            <Pencil className="size-3" />
            <span>Ubah</span>
          </Button>
        </div>
        <p className="text-muted-foreground">
          Alamat: <span className="text-foreground">{values.address}</span>
        </p>
        {hasCoords ? (
          <div className="flex items-center gap-1.5">
            <Badge variant="success" className="gap-1 tabular-nums">
              <MapPin className="size-3" />
              <span>
                Titik peta tersimpan
                {distanceMeters !== null ? ` · ± ${formatDistanceMeters(distanceMeters)}` : ""}
              </span>
            </Badge>
          </div>
        ) : null}
        <p className="text-muted-foreground">
          Wali: <strong className="text-foreground">{values.guardianName}</strong> ({values.guardianRelation}) ·{" "}
          <span className="text-foreground tabular-nums">{values.guardianPhone}</span>
        </p>
      </div>

      <div className="space-y-2 px-4 py-3.5 text-xs sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-foreground">3. Berkas Terunggah ({docs.length})</span>
          <Button type="button" size="xs" variant="outline" onClick={() => { onJumpStep(3); }}>
            <Pencil className="size-3" />
            <span>Ubah</span>
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {docs.map((doc) => (
            <Badge key={doc.type} variant="success" className="gap-1 text-[11px]">
              <CheckCircle2 className="size-3" />
              <span>{doc.filename}</span>
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
}
