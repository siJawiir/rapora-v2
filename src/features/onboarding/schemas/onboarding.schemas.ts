import { z } from "zod";
import {
  EDUCATION_LEVEL_VALUES,
  isMadrasahLevel,
  isPaudLevel,
  slugifySchoolName,
} from "@/config/education-levels";

export { isMadrasahLevel, isPaudLevel, slugifySchoolName };

export const bootstrapSchoolSchema = z.object({
  adminName: z.string().trim().min(3, "Nama admin minimal 3 karakter."),
  adminEmail: z.email("Format email tidak valid."),
  adminPassword: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter."),
  adminGender: z.enum(["L", "P"]),
  schoolName: z.string().trim().min(3, "Nama sekolah minimal 3 karakter."),
  level: z.enum(EDUCATION_LEVEL_VALUES),
  ownership: z.enum(["NEGERI", "SWASTA"]),
  curriculumType: z.enum(["KURIKULUM_NASIONAL", "KURIKULUM_2013"]),
  npsn: z.string().trim().max(20).optional().or(z.literal("")),
  address: z.string().trim().min(5, "Alamat sekolah minimal 5 karakter."),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  academicYearName: z
    .string()
    .trim()
    .regex(
      /^\d{4}\/\d{4}$/,
      "Format tahun ajaran harus YYYY/YYYY, mis. 2026/2027."
    ),
});

export type BootstrapSchoolInput = z.infer<typeof bootstrapSchoolSchema>;
