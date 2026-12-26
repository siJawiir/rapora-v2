"use client";

import { Sparkles } from "lucide-react";
import { FormGroup } from "@/components/forms/form-group";
import { FormInputNumber } from "@/components/forms/form-input-number";
import { FormTextarea } from "@/components/forms/form-textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export interface ReportCardEditorFormValues {
  homeroomNote: string;
  sickDays: number;
  permitDays: number;
  absentDays: number;
  heightCm: number | null;
  weightKg: number | null;
  subjectDescriptions: { id: string; description: string }[];
}

interface ReportHomeroomNoteFieldsProps {
  isGenerating: boolean;
  onGenerateAi: () => void;
}

export function ReportHomeroomNoteFields({
  isGenerating,
  onGenerateAi,
}: ReportHomeroomNoteFieldsProps): React.JSX.Element {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label className="text-xs font-semibold">Catatan Wali Kelas</Label>
          <Button
            type="button"
            size="xs"
            variant="outline"
            disabled={isGenerating}
            onClick={onGenerateAi}
          >
            <Sparkles className="size-3.5 text-primary" />
            <span>{isGenerating ? "Menyusun..." : "Buat Draf AI"}</span>
          </Button>
        </div>
        <FormTextarea<ReportCardEditorFormValues>
          name="homeroomNote"
          placeholder="Tulis catatan perkembangan menyeluruh dan motivasi untuk siswa..."
          rows={6}
          spellCheck={false}
          containerClassName="max-h-56"
        />
      </div>

      <FormGroup
        label="Ketidakhadiran Semester (Hari)"
        description="Terisi dari rekap absensi, dapat disesuaikan bila perlu."
        columns={3}
      >
        <FormInputNumber<ReportCardEditorFormValues>
          name="sickDays"
          label="Sakit"
          min={0}
          max={365}
          thousandSeparator={false}
          size="sm"
          fallbackValue={0}
          placeholder="0"
          className="px-2 text-center font-semibold"
        />
        <FormInputNumber<ReportCardEditorFormValues>
          name="permitDays"
          label="Izin"
          min={0}
          max={365}
          thousandSeparator={false}
          size="sm"
          fallbackValue={0}
          placeholder="0"
          className="px-2 text-center font-semibold"
        />
        <FormInputNumber<ReportCardEditorFormValues>
          name="absentDays"
          label="Alpa"
          min={0}
          max={365}
          thousandSeparator={false}
          size="sm"
          fallbackValue={0}
          placeholder="0"
          className="px-2 text-center font-semibold"
        />
      </FormGroup>

      <FormGroup
        label="Pertumbuhan Anak (Opsional)"
        description="Ditampilkan pada identitas rapor semester ini."
        columns={2}
      >
        <FormInputNumber<ReportCardEditorFormValues>
          name="heightCm"
          label="Tinggi Badan"
          min={30}
          max={250}
          allowDecimal
          thousandSeparator={false}
          size="sm"
          fallbackValue={null}
          rightAddon="cm"
          placeholder="112"
        />
        <FormInputNumber<ReportCardEditorFormValues>
          name="weightKg"
          label="Berat Badan"
          min={3}
          max={200}
          allowDecimal
          thousandSeparator={false}
          size="sm"
          fallbackValue={null}
          rightAddon="kg"
          placeholder="19.5"
        />
      </FormGroup>
    </div>
  );
}
