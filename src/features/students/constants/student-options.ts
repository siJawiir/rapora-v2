import type {
  StudentTableRow,
  UpsertStudentInput,
} from "@/features/students/schemas/student.schemas";

export const GENDER_OPTIONS = [
  { value: "L", label: "Laki-laki" },
  { value: "P", label: "Perempuan" },
];

export const RELIGION_OPTIONS = [
  { value: "ISLAM", label: "Islam" },
  { value: "KRISTEN", label: "Kristen" },
  { value: "KATOLIK", label: "Katolik" },
  { value: "HINDU", label: "Hindu" },
  { value: "BUDDHA", label: "Buddha" },
  { value: "KONGHUCU", label: "Konghucu" },
  { value: "KEPERCAYAAN", label: "Kepercayaan" },
];

export const RELIGION_LABELS: Record<string, string> = {
  ISLAM: "Islam",
  KRISTEN: "Kristen",
  KATOLIK: "Katolik",
  HINDU: "Hindu",
  BUDDHA: "Buddha",
  KONGHUCU: "Konghucu",
  KEPERCAYAAN: "Kepercayaan",
};

export const ENTRY_TYPE_OPTIONS = [
  { value: "NEW", label: "Siswa Baru" },
  { value: "TRANSFER_IN", label: "Pindahan" },
];

export const RELATIONSHIP_OPTIONS = [
  { value: "IBU", label: "Ibu" },
  { value: "AYAH", label: "Ayah" },
  { value: "WALI", label: "Wali" },
];

export function toUpsertStudentDefaults(
  student: StudentTableRow
): UpsertStudentInput {
  return {
    id: student.id,
    fullName: student.fullName,
    nickname: student.nickname ?? "",
    nis: student.nis ?? "",
    nisn: student.nisn ?? "",
    nik: "",
    gender: student.gender,
    birthPlace: student.birthPlace ?? "",
    birthDate: student.birthDate,
    religion: student.religion as UpsertStudentInput["religion"],
    address: student.address ?? "",
    phone: student.phone ?? "",
    entryType: student.entryType as UpsertStudentInput["entryType"],
    previousSchool: student.previousSchool ?? "",
    guardianFullName: "",
    guardianPhone: "",
    guardianRelationship: "IBU",
    guardianOccupation: "",
  };
}
