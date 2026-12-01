import { z } from "zod";

export const upsertStudentSchema = z.object({
  id: z.uuid().optional(),
  fullName: z.string().trim().min(3, "Nama lengkap siswa minimal 3 karakter."),
  nickname: z.string().trim().max(40).optional().or(z.literal("")),
  nis: z.string().trim().max(30).optional().or(z.literal("")),
  nisn: z.string().trim().max(20).optional().or(z.literal("")),
  nik: z
    .string()
    .trim()
    .regex(/^$|^\d{16}$/, "NIK harus tepat 16 digit angka.")
    .optional()
    .or(z.literal("")),
  gender: z.enum(["L", "P"]),
  birthPlace: z.string().trim().max(80).optional().or(z.literal("")),
  birthDate: z.string().min(4, "Tanggal lahir wajib diisi."),
  religion: z.enum([
    "ISLAM",
    "KRISTEN",
    "KATOLIK",
    "HINDU",
    "BUDDHA",
    "KONGHUCU",
    "KEPERCAYAAN",
  ]),
  address: z.string().trim().max(255).optional().or(z.literal("")),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  entryType: z.enum(["NEW", "TRANSFER_IN"]),
  previousSchool: z.string().trim().max(120).optional().or(z.literal("")),
  guardianFullName: z.string().trim().max(120).optional().or(z.literal("")),
  guardianPhone: z.string().trim().max(25).optional().or(z.literal("")),
  guardianRelationship: z.enum(["AYAH", "IBU", "WALI"]),
  guardianOccupation: z.string().trim().max(80).optional().or(z.literal("")),
});

export type UpsertStudentInput = z.infer<typeof upsertStudentSchema>;

export const addStudentGuardianSchema = z.object({
  studentId: z.uuid(),
  fullName: z.string().trim().min(3, "Nama wali minimal 3 karakter."),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  email: z.email("Email wali tidak valid.").optional().or(z.literal("")),
  occupation: z.string().trim().max(80).optional().or(z.literal("")),
  relationship: z.enum(["AYAH", "IBU", "WALI"]),
  isPrimary: z.boolean(),
});

export type AddStudentGuardianInput = z.infer<typeof addStudentGuardianSchema>;

export interface StudentTableRow {
  id: string;
  fullName: string;
  nickname: string | null;
  nis: string | null;
  nisn: string | null;
  maskedNik: string;
  gender: "L" | "P";
  birthPlace: string | null;
  birthDate: string;
  religion: string;
  address: string | null;
  phone: string | null;
  entryType: string;
  previousSchool: string | null;
  status: string;
  hasAccount: boolean;
  activeClassName: string | null;
  activeClassId: string | null;
  primaryGuardianName: string | null;
  primaryGuardianPhone: string | null;
}
