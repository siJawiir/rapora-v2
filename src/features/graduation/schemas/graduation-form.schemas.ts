import { z } from "zod";

export const promotionDecisionFormSchema = z
  .object({
    decision: z.enum(["PROMOTED", "RETAINED"]),
    toGradeLevelId: z.string(),
    note: z.string().max(500, "Catatan maksimal 500 karakter."),
  })
  .superRefine((data, ctx) => {
    if (data.decision === "RETAINED" && data.note.trim().length < 5) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "Alasan wajib diisi minimal 5 karakter untuk keputusan tinggal kelas.",
      });
    }
  });

export type PromotionDecisionFormValues = z.infer<typeof promotionDecisionFormSchema>;

export const rolloverFormSchema = z
  .object({
    newYearName: z
      .string()
      .trim()
      .min(4, "Nama tahun ajaran minimal 4 karakter.")
      .max(40, "Nama tahun ajaran maksimal 40 karakter."),
    startYear: z.number().int().min(2020, "Minimal tahun 2020.").max(2100),
    endYear: z.number().int().min(2021, "Minimal tahun 2021.").max(2101),
    copyClassGroups: z.boolean(),
    copyTeachingAssignments: z.boolean(),
    enrollPromotedStudents: z.boolean(),
    activateNewYear: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.endYear <= data.startYear) {
      ctx.addIssue({
        code: "custom",
        path: ["endYear"],
        message: "Tahun selesai harus lebih besar dari tahun mulai.",
      });
    }
  });

export type RolloverFormValues = z.infer<typeof rolloverFormSchema>;

export const createBatchFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama batch minimal 3 karakter.")
    .max(120, "Nama batch maksimal 120 karakter."),
  graduationDate: z.string().trim(),
  minAttendancePercent: z
    .number()
    .min(0, "Minimal 0%.")
    .max(100, "Maksimal 100%."),
});

export type CreateBatchFormValues = z.infer<typeof createBatchFormSchema>;

export const editGraduateFormSchema = z.object({
  result: z.enum(["GRADUATED", "NOT_GRADUATED", "DEFERRED"]),
  sklNumber: z.string().trim().max(80, "Nomor maksimal 80 karakter."),
  diplomaNumber: z.string().trim().max(80, "Nomor maksimal 80 karakter."),
  nextSchool: z.string().trim().max(150, "Nama sekolah maksimal 150 karakter."),
  notes: z.string().trim().max(400, "Catatan maksimal 400 karakter."),
});

export type EditGraduateFormValues = z.infer<typeof editGraduateFormSchema>;

export const editAlumniFormSchema = z.object({
  activity: z.string().trim().max(120, "Aktivitas maksimal 120 karakter."),
  institution: z.string().trim().max(160, "Institusi maksimal 160 karakter."),
  contact: z.string().trim().max(80, "Kontak maksimal 80 karakter."),
});

export type EditAlumniFormValues = z.infer<typeof editAlumniFormSchema>;

export const transferOutFormSchema = z.object({
  studentId: z.string().min(1, "Pilih siswa terlebih dahulu."),
  date: z.string().min(8, "Tanggal pindah wajib diisi."),
  otherSchool: z
    .string()
    .trim()
    .min(2, "Sekolah tujuan wajib diisi.")
    .max(160, "Nama sekolah maksimal 160 karakter."),
  reason: z
    .string()
    .trim()
    .min(3, "Alasan pindah wajib diisi.")
    .max(400, "Alasan maksimal 400 karakter."),
  letterNumber: z.string().trim().max(80, "Nomor surat maksimal 80 karakter."),
});

export type TransferOutFormValues = z.infer<typeof transferOutFormSchema>;

export const transferInFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama lengkap siswa wajib diisi.")
    .max(120, "Nama maksimal 120 karakter."),
  gender: z.enum(["L", "P"]),
  birthPlace: z.string().trim().max(80, "Tempat lahir maksimal 80 karakter."),
  birthDate: z.string().min(8, "Tanggal lahir wajib diisi."),
  nis: z.string().trim().max(30, "NIS maksimal 30 karakter."),
  nisn: z.string().trim().max(30, "NISN maksimal 30 karakter."),
  otherSchool: z
    .string()
    .trim()
    .min(2, "Sekolah asal wajib diisi.")
    .max(160, "Nama sekolah maksimal 160 karakter."),
  date: z.string().min(8, "Tanggal masuk wajib diisi."),
  reason: z.string().trim().max(400, "Alasan maksimal 400 karakter."),
  classGroupId: z.string().trim(),
});

export type TransferInFormValues = z.infer<typeof transferInFormSchema>;
