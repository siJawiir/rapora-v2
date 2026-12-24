"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { InputOption } from "@/components/ui/input-option";
import { ENTRY_TYPE_OPTIONS } from "@/features/students/constants/student-options";
import type {
  StudentTableRow,
  UpsertStudentInput,
} from "@/features/students/schemas/student.schemas";

interface StudentIdStripProps {
  student: StudentTableRow;
  isEditing: boolean;
}

export function StudentIdStrip({
  student,
  isEditing,
}: StudentIdStripProps): React.JSX.Element {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<UpsertStudentInput>();

  const entryLabel =
    student.entryType === "TRANSFER_IN" ? "Pindahan" : "Siswa Baru";

  if (!isEditing) {
    return (
      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3.5 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted-foreground">NIS</dt>
          <dd className="mt-0.5 text-sm font-medium text-foreground tabular-nums">
            {student.nis ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">NISN</dt>
          <dd className="mt-0.5 text-sm font-medium text-foreground tabular-nums">
            {student.nisn ?? "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">NIK</dt>
          <dd className="mt-0.5 text-sm font-medium text-foreground tabular-nums">
            {student.maskedNik}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Jalur Masuk</dt>
          <dd className="mt-0.5 truncate text-sm font-medium text-foreground">
            {entryLabel}
          </dd>
        </div>
      </dl>
    );
  }

  return (
    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3.5 sm:grid-cols-4">
      <div>
        <dt className="mb-1 text-xs font-medium text-muted-foreground">NIS</dt>
        <dd>
          <Input
            {...register("nis")}
            inputSize="sm"
            placeholder="Nomor Induk Sekolah"
            aria-invalid={Boolean(errors.nis)}
            className="tabular-nums"
          />
          {errors.nis?.message && (
            <p className="mt-1 text-xs text-destructive">{errors.nis.message}</p>
          )}
        </dd>
      </div>
      <div>
        <dt className="mb-1 text-xs font-medium text-muted-foreground">NISN</dt>
        <dd>
          <Input
            {...register("nisn")}
            inputSize="sm"
            placeholder="10 digit NISN"
            aria-invalid={Boolean(errors.nisn)}
            className="tabular-nums"
          />
          {errors.nisn?.message && (
            <p className="mt-1 text-xs text-destructive">
              {errors.nisn.message}
            </p>
          )}
        </dd>
      </div>
      <div>
        <dt className="mb-1 text-xs font-medium text-muted-foreground">
          NIK Baru (16 digit)
        </dt>
        <dd>
          <Input
            {...register("nik")}
            inputSize="sm"
            placeholder="Kosongkan jika tetap"
            aria-invalid={Boolean(errors.nik)}
            className="tabular-nums"
          />
          {errors.nik?.message && (
            <p className="mt-1 text-xs text-destructive">{errors.nik.message}</p>
          )}
        </dd>
      </div>
      <div>
        <dt className="mb-1 text-xs font-medium text-muted-foreground">
          Jalur Masuk
        </dt>
        <dd>
          <Controller
            name="entryType"
            control={control}
            render={({ field }) => (
              <InputOption
                size="sm"
                searchable={false}
                value={field.value}
                onValueChange={field.onChange}
                options={ENTRY_TYPE_OPTIONS}
              />
            )}
          />
        </dd>
      </div>
    </dl>
  );
}
