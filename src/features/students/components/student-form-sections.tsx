"use client";

import { Hash, MapPin, Phone, User } from "lucide-react";
import { FormGroup } from "@/components/forms/form-group";
import { FormInput } from "@/components/forms/form-input";
import { FormInputOption } from "@/components/forms/form-input-option";
import type { UpsertStudentInput } from "@/features/students/schemas/student.schemas";

const GENDER_OPTIONS = [
  { value: "L", label: "Laki-laki" },
  { value: "P", label: "Perempuan" },
];

const RELIGION_OPTIONS = [
  { value: "ISLAM", label: "Islam" },
  { value: "KRISTEN", label: "Kristen" },
  { value: "KATOLIK", label: "Katolik" },
  { value: "HINDU", label: "Hindu" },
  { value: "BUDDHA", label: "Buddha" },
  { value: "KONGHUCU", label: "Konghucu" },
  { value: "KEPERCAYAAN", label: "Kepercayaan" },
];

const ENTRY_TYPE_OPTIONS = [
  { value: "NEW", label: "Peserta Didik Baru" },
  { value: "TRANSFER_IN", label: "Siswa Pindahan (Mutasi Masuk)" },
];

const RELATIONSHIP_OPTIONS = [
  { value: "IBU", label: "Ibu" },
  { value: "AYAH", label: "Ayah" },
  { value: "WALI", label: "Wali" },
];

export function StudentFormSections({
  isEditing,
}: {
  isEditing: boolean;
}): React.JSX.Element {
  return (
    <>
      <FormGroup
        label="1. Biodata Pokok Siswa"
        description="Sesuai akta kelahiran atau kartu keluarga resmi."
      >
        <FormInput<UpsertStudentInput>
          name="fullName"
          label="Nama Lengkap"
          placeholder="Nama sesuai akta lahir"
          leftIcon={<User className="size-4" />}
          containerClassName="sm:col-span-2"
          required
        />
        <FormInput<UpsertStudentInput>
          name="nickname"
          label="Nama Panggilan"
          placeholder="Untuk sapaan narasi rapor AI"
        />
        <FormInputOption<UpsertStudentInput>
          name="gender"
          label="Jenis Kelamin"
          options={GENDER_OPTIONS}
          required
        />
        <FormInput<UpsertStudentInput>
          name="birthPlace"
          label="Tempat Lahir"
          placeholder="Kota / Kabupaten"
        />
        <FormInput<UpsertStudentInput>
          name="birthDate"
          type="date"
          label="Tanggal Lahir"
          required
        />
        <FormInputOption<UpsertStudentInput>
          name="religion"
          label="Agama"
          options={RELIGION_OPTIONS}
          required
        />
        <FormInput<UpsertStudentInput>
          name="nik"
          label="NIK (16 digit)"
          placeholder={isEditing ? "Kosongkan jika tetap" : "16 digit NIK"}
        />
      </FormGroup>

      <FormGroup label="2. Nomor Induk & Riwayat Masuk">
        <FormInput<UpsertStudentInput>
          name="nis"
          label="NIS"
          placeholder="Nomor Induk Sekolah"
          leftIcon={<Hash className="size-4" />}
        />
        <FormInput<UpsertStudentInput>
          name="nisn"
          label="NISN"
          placeholder="10 digit NISN"
          leftIcon={<Hash className="size-4" />}
        />
        <FormInputOption<UpsertStudentInput>
          name="entryType"
          label="Status Masuk"
          options={ENTRY_TYPE_OPTIONS}
        />
        <FormInput<UpsertStudentInput>
          name="previousSchool"
          label="Asal Sekolah / TK Sebelumnya"
          placeholder="Opsional"
        />
      </FormGroup>

      <FormGroup label="3. Kontak & Alamat Siswa">
        <FormInput<UpsertStudentInput>
          name="phone"
          label="No. HP / WhatsApp Siswa (Opsional)"
          placeholder="0812..."
          leftIcon={<Phone className="size-4" />}
        />
        <FormInput<UpsertStudentInput>
          name="address"
          label="Alamat Lengkap"
          placeholder="Jalan, RT/RW, Desa/Kelurahan, Kota"
          leftIcon={<MapPin className="size-4" />}
          containerClassName="sm:col-span-2"
        />
      </FormGroup>

      {!isEditing && (
        <FormGroup
          label="4. Orang Tua / Wali Utama (Opsional)"
          description="Jika nomor WhatsApp cocok dengan data wali yang sudah ada, sistem otomatis menautkan kakak-adik."
        >
          <FormInput<UpsertStudentInput>
            name="guardianFullName"
            label="Nama Orang Tua / Wali"
            placeholder="Contoh: Siti Aminah"
            leftIcon={<User className="size-4" />}
          />
          <FormInputOption<UpsertStudentInput>
            name="guardianRelationship"
            label="Hubungan"
            options={RELATIONSHIP_OPTIONS}
          />
          <FormInput<UpsertStudentInput>
            name="guardianPhone"
            label="No. WhatsApp Wali"
            placeholder="0812..."
            leftIcon={<Phone className="size-4" />}
          />
          <FormInput<UpsertStudentInput>
            name="guardianOccupation"
            label="Pekerjaan Wali"
            placeholder="Opsional"
          />
        </FormGroup>
      )}
    </>
  );
}
