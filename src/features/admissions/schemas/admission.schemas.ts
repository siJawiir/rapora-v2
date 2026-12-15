import { z } from "zod";

export const createPeriodSchema = z
  .object({
    academicYearId: z.uuid(),
    gradeLevelId: z.uuid(),
    name: z.string().trim().min(3, "Nama periode minimal 3 karakter.").max(120),
    slug: z
      .string()
      .trim()
      .min(3)
      .max(60)
      .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung."),
    capacity: z.number().int().min(1).max(2000),
    openAt: z.string().min(8),
    closeAt: z.string().min(8),
  })
  .superRefine((data, ctx) => {
    if (data.closeAt < data.openAt) {
      ctx.addIssue({
        code: "custom",
        path: ["closeAt"],
        message: "Tanggal tutup harus setelah atau sama dengan tanggal buka.",
      });
    }
  });

export const updatePeriodStatusSchema = z.object({
  periodId: z.uuid(),
  status: z.enum(["DRAFT", "OPEN", "CLOSED", "SELECTION", "ANNOUNCED", "FINISHED"]),
});

export const uploadedDocInputSchema = z.object({
  type: z.string().trim().min(2).max(40),
  fileId: z.uuid(),
});

export const publicSubmitApplicationSchema = z.object({
  schoolSlug: z.string().trim().min(2),
  periodId: z.uuid(),
  trackId: z.uuid(),
  fullName: z.string().trim().min(2, "Nama lengkap wajib diisi.").max(120),
  nik: z
    .string()
    .trim()
    .regex(/^\d{16}$/, "NIK wajib terdiri dari 16 digit angka."),
  nisn: z.string().trim().max(20).optional(),
  gender: z.enum(["L", "P"]),
  birthPlace: z.string().trim().min(2, "Tempat lahir wajib diisi.").max(80),
  birthDate: z.string().min(8, "Tanggal lahir wajib diisi."),
  previousSchool: z.string().trim().max(150).optional(),
  address: z.string().trim().min(5, "Alamat lengkap wajib diisi.").max(300),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  guardianName: z.string().trim().min(2, "Nama orang tua/wali wajib diisi.").max(120),
  guardianRelation: z.enum(["AYAH", "IBU", "WALI"]),
  guardianPhone: z.string().trim().min(8, "Nomor WhatsApp/HP wajib diisi.").max(25),
  guardianEmail: z.email("Format email tidak valid.").or(z.literal("")).optional(),
  guardianOccupation: z.string().trim().max(80).optional(),
  achievementScore: z.number().min(0).max(1000).nullable().optional(),
  documents: z.array(uploadedDocInputSchema).min(1, "Unggah minimal 1 dokumen wajib."),
});

export const publicLookupStatusSchema = z.object({
  schoolSlug: z.string().trim().min(2),
  registrationNumber: z.string().trim().min(6, "Nomor registrasi wajib diisi.").max(40),
  birthDate: z.string().min(8, "Tanggal lahir wajib diisi."),
});

export const resubmitDocumentSchema = z.object({
  schoolSlug: z.string().trim().min(2),
  registrationNumber: z.string().trim().min(6),
  birthDate: z.string().min(8),
  documentId: z.uuid(),
  newFileId: z.uuid(),
});

export const verifyDocumentSchema = z.object({
  documentId: z.uuid(),
  status: z.enum(["VALID", "INVALID"]),
  note: z.string().trim().max(250).optional(),
});

export const updateApplicationStatusSchema = z.object({
  applicationId: z.uuid(),
  status: z.enum(["VERIFYING", "REVISION_NEEDED", "VERIFIED", "REJECTED", "RE_REGISTERED"]),
  decisionNote: z.string().trim().max(500).optional(),
});

export const runAiConsistencySchema = z.object({
  applicationId: z.uuid(),
});

export const runSelectionSchema = z.object({
  periodId: z.uuid(),
});

export const convertApplicantSchema = z.object({
  applicationId: z.uuid(),
  classGroupId: z.string().trim().optional(),
  nis: z.string().trim().max(30).optional(),
  createGuardianAccount: z.boolean().default(true),
});
