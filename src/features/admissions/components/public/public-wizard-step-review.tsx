"use client";

import { CheckCircle2, Pencil } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  UploadedDocFile,
  WizardStepNumber,
} from "@/features/admissions/hooks/use-public-spmb-wizard";
import type { PublicSpmbWizardFormValues } from "@/features/admissions/schemas/admission-form.schemas";
import type { PublicSpmbPeriodOption } from "@/features/admissions/types/admission.types";
import { maskNikDisplay } from "@/features/admissions/utils/admission-helpers";

interface PublicWizardStepReviewProps {
  period: PublicSpmbPeriodOption;
  uploadedDocs: Record<string, UploadedDocFile>;
  onJumpStep: (step: WizardStepNumber) => void;
}

export function PublicWizardStepReview({
  period,
  uploadedDocs,
  onJumpStep,
}: PublicWizardStepReviewProps): React.JSX.Element {
  const { control } = useFormContext<PublicSpmbWizardFormValues>();
  const values = useWatch({ control });
  const track = period.tracks.find((t) => t.id === values.trackId);
  const docs = Object.values(uploadedDocs);

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <div>
        <h3 className="text-sm font-bold text-foreground">Tinjau Data Sebelum Mengirim</h3>
        <p className="text-xs text-muted-foreground">
          Pastikan seluruh biodata, nomor WhatsApp, dan dokumen sudah benar.
        </p>
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-foreground">1. Jalur &amp; Biodata Anak</span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              onJumpStep(1);
            }}
            className="h-6 gap-1 px-2 text-[11px]"
          >
            <Pencil className="size-3" />
            <span>Ubah</span>
          </Button>
        </div>
        <p>Jalur: <strong>{track?.name ?? "—"}</strong></p>
        <p>Nama: <strong>{values.fullName}</strong> ({values.gender === "P" ? "Perempuan" : "Laki-laki"})</p>
        <p>NIK: <span className="font-mono">{maskNikDisplay(values.nik ?? "")}</span> · TTL: {values.birthPlace}, {values.birthDate}</p>
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-foreground">2. Alamat &amp; Wali</span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              onJumpStep(2);
            }}
            className="h-6 gap-1 px-2 text-[11px]"
          >
            <Pencil className="size-3" />
            <span>Ubah</span>
          </Button>
        </div>
        <p>Alamat: {values.address}</p>
        <p>Wali: <strong>{values.guardianName}</strong> ({values.guardianRelation}) · {values.guardianPhone}</p>
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-foreground">3. Berkas Terunggah ({docs.length})</span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              onJumpStep(3);
            }}
            className="h-6 gap-1 px-2 text-[11px]"
          >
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
    </div>
  );
}
