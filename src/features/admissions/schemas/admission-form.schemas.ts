import { z } from "zod";

export const createPeriodFormSchema = z
  .object({
    academicYearId: z.string().min(1, "Pilih tahun ajaran."),
    gradeLevelId: z.string().min(1, "Pilih tingkat kelas masuk."),
    name: z.string().trim().min(3, "Nama periode minimal 3 karakter.").max(120),
    slug: z
      .string()
      .trim()
      .min(3, "Slug minimal 3 karakter.")
      .max(60)
      .regex(/^[a-z0-9-]+$/, "Hanya huruf kecil, angka, dan tanda hubung (-)."),
    capacity: z.number().int().min(1, "Kapasitas minimal 1 kursi.").max(2000),
    openAt: z.string().min(8, "Tanggal buka wajib diisi."),
    closeAt: z.string().min(8, "Tanggal tutup wajib diisi."),
  })
  .superRefine((data, ctx) => {
    if (data.closeAt < data.openAt) {
      ctx.addIssue({
        code: "custom",
        path: ["closeAt"],
        message: "Tanggal tutup tidak boleh sebelum tanggal buka.",
      });
    }
  });

export type CreatePeriodFormValues = z.infer<typeof createPeriodFormSchema>;

export const convertApplicantFormSchema = z.object({
  classGroupId: z.string().trim(),
  nis: z.string().trim().max(30, "NIS maksimal 30 karakter."),
  createGuardianAccount: z.boolean(),
});

export type ConvertApplicantFormValues = z.infer<typeof convertApplicantFormSchema>;

export const applicationDecisionFormSchema = z.object({
  decisionNote: z.string().trim().max(500, "Catatan maksimal 500 karakter."),
});

export type ApplicationDecisionFormValues = z.infer<typeof applicationDecisionFormSchema>;

export const publicLookupFormSchema = z.object({
  registrationNumber: z
    .string()
    .trim()
    .min(6, "Masukkan nomor registrasi yang valid.")
    .max(40),
  birthDate: z.string().min(8, "Tanggal lahir anak wajib diisi."),
});

export type PublicLookupFormValues = z.infer<typeof publicLookupFormSchema>;

export const publicSpmbWizardFormSchema = z.object({
  trackId: z.string().min(1, "Pilih jalur pendaftaran."),
  fullName: z.string().trim().min(2, "Nama lengkap anak wajib diisi.").max(120),
  nik: z
    .string()
    .trim()
    .regex(/^\d{16}$/, "NIK wajib tepat 16 digit angka."),
  nisn: z.string().trim().max(20),
  gender: z.enum(["L", "P"]),
  birthPlace: z.string().trim().min(2, "Tempat lahir wajib diisi.").max(80),
  birthDate: z.string().min(8, "Tanggal lahir wajib diisi."),
  previousSchool: z.string().trim().max(150),
  address: z.string().trim().min(5, "Alamat lengkap wajib diisi.").max(300),
  latitude: z.string().trim(),
  longitude: z.string().trim(),
  guardianName: z.string().trim().min(2, "Nama orang tua/wali wajib diisi.").max(120),
  guardianRelation: z.enum(["AYAH", "IBU", "WALI"]),
  guardianPhone: z.string().trim().min(8, "Nomor WhatsApp wajib diisi.").max(25),
  guardianEmail: z
    .string()
    .trim()
    .refine(
      (val) => val.length === 0 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Format email tidak valid."
    ),
  guardianOccupation: z.string().trim().max(80),
  achievementScore: z.string().trim(),
});

export type PublicSpmbWizardFormValues = z.infer<typeof publicSpmbWizardFormSchema>;
