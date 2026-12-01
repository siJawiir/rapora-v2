"use client";

import { Briefcase, Mail, Phone, User } from "lucide-react";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import type { UpsertStaffInput } from "@/features/staff/schemas/staff.schemas";

const GENDER_OPTIONS = [
  { value: "L", label: "Laki-laki" },
  { value: "P", label: "Perempuan" },
];

const EMPLOYMENT_OPTIONS = [
  { value: "GTY", label: "GTY (Guru Tetap Yayasan)" },
  { value: "GTT", label: "GTT (Guru Tidak Tetap)" },
  { value: "PNS", label: "PNS / ASN" },
  { value: "PPPK", label: "PPPK" },
  { value: "HONORER", label: "Honorer" },
  { value: "LAINNYA", label: "Lainnya" },
];

export function StaffFormFields({
  isEditing,
}: {
  isEditing: boolean;
}): React.JSX.Element {
  return (
    <>
      <FormGroup
        label="1. Identitas Pendidik &amp; Tenaga Kependidikan"
        description="Nama lengkap beserta gelar resmi untuk tampilan rapor."
      >
        <FormInput<UpsertStaffInput>
          name="fullName"
          label="Nama Lengkap"
          placeholder="Nama lengkap tanpa gelar"
          leftIcon={<User className="size-4" />}
          containerClassName="sm:col-span-2"
          required
        />
        <FormInput<UpsertStaffInput>
          name="frontTitle"
          label="Gelar Depan"
          placeholder="Drs. / Hj."
        />
        <FormInput<UpsertStaffInput>
          name="backTitle"
          label="Gelar Belakang"
          placeholder="S.Pd., M.Pd."
        />
        <FormInputOption<UpsertStaffInput>
          name="gender"
          label="Jenis Kelamin"
          options={GENDER_OPTIONS}
          required
        />
        <FormInput<UpsertStaffInput>
          name="nik"
          label="NIK (16 digit)"
          placeholder={
            isEditing ? "Kosongkan jika tidak diubah" : "16 digit NIK"
          }
        />
      </FormGroup>

      <FormGroup
        label="2. Kepegawaian &amp; Jabatan"
        description="Informasi NIP, NUPTK, dan peran di satuan pendidikan."
      >
        <FormInput<UpsertStaffInput>
          name="position"
          label="Jabatan"
          placeholder="Guru Kelas / Guru Mapel / TU"
          leftIcon={<Briefcase className="size-4" />}
        />
        <FormInputOption<UpsertStaffInput>
          name="employmentStatus"
          label="Status Kepegawaian"
          options={EMPLOYMENT_OPTIONS}
        />
        <FormInput<UpsertStaffInput>
          name="nip"
          label="NIP"
          placeholder="Opsional"
        />
        <FormInput<UpsertStaffInput>
          name="nuptk"
          label="NUPTK"
          placeholder="Opsional"
        />
        <FormInput<UpsertStaffInput>
          name="lastEducation"
          label="Pendidikan Terakhir"
          placeholder="Contoh: S1 Pendidikan Matematika"
          containerClassName="sm:col-span-2"
        />
      </FormGroup>

      <FormGroup label="3. Kontak Resmi">
        <FormInput<UpsertStaffInput>
          name="email"
          type="email"
          label="Email"
          placeholder="guru@sekolah.sch.id"
          leftIcon={<Mail className="size-4" />}
        />
        <FormInput<UpsertStaffInput>
          name="phone"
          label="No. WhatsApp"
          placeholder="0812..."
          leftIcon={<Phone className="size-4" />}
        />
      </FormGroup>
    </>
  );
}
