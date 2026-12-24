"use client";

import { Controller, useFormContext } from "react-hook-form";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { InputOption } from "@/components/ui/input-option";
import { Textarea } from "@/components/ui/textarea";
import { StudentBiodataEditFooter } from "@/features/students/components/student-biodata-edit-footer";
import {
  GENDER_OPTIONS,
  RELIGION_OPTIONS,
} from "@/features/students/constants/student-options";
import type { UpsertStudentInput } from "@/features/students/schemas/student.schemas";

interface StudentBiodataEditFieldsProps {
  isSaving: boolean;
  onCancel: () => void;
  onSave: () => void;
}

export function StudentBiodataEditFields({
  isSaving,
  onCancel,
  onSave,
}: StudentBiodataEditFieldsProps): React.JSX.Element {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<UpsertStudentInput>();

  return (
    <>
      <dl className="divide-y divide-border/70 px-4 text-sm">
        <div className="grid grid-cols-[112px_1fr] items-center gap-3 py-2.5">
          <dt className="text-xs font-medium text-muted-foreground">Panggilan</dt>
          <dd className="min-w-0">
            <Input {...register("nickname")} inputSize="sm" placeholder="Nama panggilan" />
          </dd>
        </div>

        <div className="grid grid-cols-[112px_1fr] items-center gap-3 py-2.5">
          <dt className="text-xs font-medium text-muted-foreground">Jenis Kelamin</dt>
          <dd className="min-w-0">
            <Controller
              name="gender"
              control={control}
              render={({ field }) => (
                <InputOption size="sm" searchable={false} value={field.value} onValueChange={field.onChange} options={GENDER_OPTIONS} />
              )}
            />
          </dd>
        </div>

        <div className="grid grid-cols-[112px_1fr] items-start gap-3 py-2.5">
          <dt className="pt-1.5 text-xs font-medium text-muted-foreground">Tempat, Lahir</dt>
          <dd className="min-w-0 space-y-2">
            <Input {...register("birthPlace")} inputSize="sm" placeholder="Kota / Kabupaten" />
            <Controller
              name="birthDate"
              control={control}
              render={({ field }) => (
                <DatePicker size="sm" value={field.value} onChange={field.onChange} invalid={Boolean(errors.birthDate)} placeholder="Pilih tanggal lahir" />
              )}
            />
            {errors.birthDate?.message && (
              <p className="text-xs text-destructive">{errors.birthDate.message}</p>
            )}
          </dd>
        </div>

        <div className="grid grid-cols-[112px_1fr] items-center gap-3 py-2.5">
          <dt className="text-xs font-medium text-muted-foreground">Agama</dt>
          <dd className="min-w-0">
            <Controller
              name="religion"
              control={control}
              render={({ field }) => (
                <InputOption size="sm" searchable={false} value={field.value} onValueChange={field.onChange} options={RELIGION_OPTIONS} />
              )}
            />
          </dd>
        </div>

        <div className="grid grid-cols-[112px_1fr] items-center gap-3 py-2.5">
          <dt className="text-xs font-medium text-muted-foreground">No. HP Siswa</dt>
          <dd className="min-w-0">
            <Input {...register("phone")} inputSize="sm" placeholder="0812..." className="tabular-nums" />
          </dd>
        </div>

        <div className="grid grid-cols-[112px_1fr] items-center gap-3 py-2.5">
          <dt className="text-xs font-medium text-muted-foreground">Sekolah Asal</dt>
          <dd className="min-w-0">
            <Input {...register("previousSchool")} inputSize="sm" placeholder="Opsional (TK/SD asal)" />
          </dd>
        </div>

        <div className="grid grid-cols-[112px_1fr] items-start gap-3 py-2.5">
          <dt className="pt-1.5 text-xs font-medium text-muted-foreground">Alamat</dt>
          <dd className="min-w-0">
            <Textarea {...register("address")} rows={2} placeholder="Jalan, RT/RW, Desa/Kelurahan, Kota" className="min-h-16 text-sm" />
          </dd>
        </div>
      </dl>

      <StudentBiodataEditFooter isSaving={isSaving} onCancel={onCancel} onSave={onSave} />
    </>
  );
}
