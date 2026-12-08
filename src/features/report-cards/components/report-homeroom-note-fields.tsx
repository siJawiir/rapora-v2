"use client";

import { Sparkles } from "lucide-react";
import { FormGroup } from "@/components/forms/form-group";
import { Button } from "@/components/ui/button";
import { InputNumber } from "@/components/ui/input-number";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ReportHomeroomNoteFieldsProps {
  homeroomNote: string;
  sickDays: number | null;
  permitDays: number | null;
  absentDays: number | null;
  isGenerating: boolean;
  onChangeNote: (val: string) => void;
  onChangeSickDays: (val: number | null) => void;
  onChangePermitDays: (val: number | null) => void;
  onChangeAbsentDays: (val: number | null) => void;
  onGenerateAi: () => void;
}

export function ReportHomeroomNoteFields({
  homeroomNote,
  sickDays,
  permitDays,
  absentDays,
  isGenerating,
  onChangeNote,
  onChangeSickDays,
  onChangePermitDays,
  onChangeAbsentDays,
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
        <Textarea
          value={homeroomNote}
          onChange={(e) => { onChangeNote(e.target.value); }}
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
        <div className="space-y-1">
          <Label className="text-[11px] text-muted-foreground">Sakit</Label>
          <InputNumber
            min={0}
            max={365}
            thousandSeparator={false}
            size="sm"
            value={sickDays}
            onValueChange={onChangeSickDays}
            placeholder="0"
            className="px-2 text-center font-semibold"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-muted-foreground">Izin</Label>
          <InputNumber
            min={0}
            max={365}
            thousandSeparator={false}
            size="sm"
            value={permitDays}
            onValueChange={onChangePermitDays}
            placeholder="0"
            className="px-2 text-center font-semibold"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] text-muted-foreground">Alpa</Label>
          <InputNumber
            min={0}
            max={365}
            thousandSeparator={false}
            size="sm"
            value={absentDays}
            onValueChange={onChangeAbsentDays}
            placeholder="0"
            className="px-2 text-center font-semibold"
          />
        </div>
      </FormGroup>
    </div>
  );
}
