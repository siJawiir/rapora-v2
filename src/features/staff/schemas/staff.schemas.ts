import { z } from "zod";

export const upsertStaffSchema = z.object({
  id: z.uuid().optional(),
  fullName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter."),
  frontTitle: z.string().trim().max(30).optional().or(z.literal("")),
  backTitle: z.string().trim().max(40).optional().or(z.literal("")),
  nip: z.string().trim().max(30).optional().or(z.literal("")),
  nuptk: z.string().trim().max(30).optional().or(z.literal("")),
  nik: z
    .string()
    .trim()
    .regex(/^$|^\d{16}$/, "NIK harus tepat 16 digit angka.")
    .optional()
    .or(z.literal("")),
  gender: z.enum(["L", "P"]),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  email: z.email("Email tidak valid.").optional().or(z.literal("")),
  position: z.string().trim().max(80).optional().or(z.literal("")),
  employmentStatus: z
    .enum(["PNS", "PPPK", "GTY", "GTT", "HONORER", "LAINNYA"])
    .optional(),
  lastEducation: z.string().trim().max(40).optional().or(z.literal("")),
});

export type UpsertStaffInput = z.infer<typeof upsertStaffSchema>;

export const toggleStaffStatusSchema = z.object({
  id: z.uuid(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

export interface StaffTableRow {
  id: string;
  fullName: string;
  frontTitle: string | null;
  backTitle: string | null;
  nip: string | null;
  nuptk: string | null;
  maskedNik: string;
  gender: "L" | "P";
  phone: string | null;
  email: string | null;
  position: string | null;
  employmentStatus: string | null;
  lastEducation: string | null;
  status: string;
  hasAccount: boolean;
  homeroomCount: number;
  assignmentCount: number;
}
