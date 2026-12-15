"use client";

import { FormDatePicker } from "@/components/forms/form-date-picker";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import { FormTextarea } from "@/components/forms/form-textarea";
import type { OptionItem } from "@/components/ui/input-option";
import type { TransferInFormValues } from "@/features/graduation/schemas/graduation-form.schemas";

interface TransferInFieldsProps {
  classOptions: OptionItem[];
}

const GENDER_OPTIONS: OptionItem[] = [
  { value: "L", label: "Laki-laki" },
  { value: "P", label: "Perempuan" },
];

export function TransferInFields({
  classOptions,
}: TransferInFieldsProps): React.JSX.Element {
  return (
    <>
      <FormGroup label="Identitas Siswa Baru" columns={2}>
        <FormInput<TransferInFormValues>
          name="fullName"
          label="Nama Lengkap"
          placeholder="Nama lengkap sesuai akta"
          containerClassName="sm:col-span-2"
          required
        />
        <FormInputOption<TransferInFormValues>
          name="gender"
          label="Jenis Kelamin"
          options={GENDER_OPTIONS}
          searchable={false}
          required
        />
        <FormDatePicker<TransferInFormValues>
          name="birthDate"
          label="Tanggal Lahir"
          required
        />
        <FormInput<TransferInFormValues>
          name="birthPlace"
          label="Tempat Lahir"
          placeholder="Kota kelahiran"
        />
        <FormInput<TransferInFormValues>
          name="nis"
          label="NIS Lokal"
          placeholder="Opsional"
        />
        <FormInput<TransferInFormValues>
          name="nisn"
          label="NISN"
          placeholder="Opsional"
        />
      </FormGroup>

      <FormGroup label="Detail Kepindahan & Penempatan" columns={2}>
        <FormInput<TransferInFormValues>
          name="otherSchool"
          label="Sekolah Asal"
          placeholder="Nama sekolah asal"
          required
        />
        <FormDatePicker<TransferInFormValues>
          name="date"
          label="Tanggal Masuk"
          required
        />
        <FormInputOption<TransferInFormValues>
          name="classGroupId"
          label="Penempatan Rombel"
          options={classOptions}
          placeholder="Pilih rombel (opsional)..."
          searchPlaceholder="Cari rombel..."
          clearable
          containerClassName="sm:col-span-2"
        />
        <FormTextarea<TransferInFormValues>
          name="reason"
          label="Keterangan / Alasan Pindah"
          placeholder="Catatan tambahan (opsional)..."
          rows={2}
          containerClassName="sm:col-span-2"
        />
      </FormGroup>
    </>
  );
}
