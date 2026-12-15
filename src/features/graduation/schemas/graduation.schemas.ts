import { z } from "zod";

export const generatePromotionProposalsSchema = z.object({
  academicYearId: z.uuid(),
  classGroupId: z.uuid(),
  minAttendancePercent: z.number().min(0).max(100).default(85),
  maxBelowKktp: z.number().int().min(0).max(20).default(2),
});

export const updatePromotionDecisionSchema = z
  .object({
    decisionId: z.uuid(),
    decision: z.enum(["PROMOTED", "RETAINED"]),
    toGradeLevelId: z.uuid().nullable().optional(),
    toClassGroupId: z.uuid().nullable().optional(),
    note: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.decision === "RETAINED" && (!data.note || data.note.length < 5)) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "Alasan wajib diisi minimal 5 karakter untuk keputusan tinggal kelas.",
      });
    }
  });

export const finalizePromotionsSchema = z.object({
  academicYearId: z.uuid(),
  classGroupId: z.uuid(),
});

export const executeRolloverSchema = z
  .object({
    sourceAcademicYearId: z.uuid(),
    newYearName: z.string().trim().min(4, "Nama tahun ajaran minimal 4 karakter.").max(40),
    startYear: z.number().int().min(2020).max(2100),
    endYear: z.number().int().min(2021).max(2101),
    copyClassGroups: z.boolean().default(true),
    copyTeachingAssignments: z.boolean().default(true),
    enrollPromotedStudents: z.boolean().default(true),
    activateNewYear: z.boolean().default(false),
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

export const createGraduationBatchSchema = z.object({
  academicYearId: z.uuid(),
  name: z.string().trim().min(3, "Nama batch minimal 3 karakter.").max(120),
  graduationDate: z.string().trim().optional(),
  minAttendancePercent: z.number().min(0).max(100).default(80),
});

export const updateGraduateSchema = z.object({
  graduateId: z.uuid(),
  result: z.enum(["GRADUATED", "NOT_GRADUATED", "DEFERRED"]),
  sklNumber: z.string().trim().max(80).optional(),
  diplomaNumber: z.string().trim().max(80).optional(),
  nextSchool: z.string().trim().max(150).optional(),
  notes: z.string().trim().max(400).optional(),
});

export const updateBatchStatusSchema = z.object({
  batchId: z.uuid(),
  status: z.enum(["FINALIZED", "ANNOUNCED", "CLOSED"]),
});

export const upsertTkaResultSchema = z.object({
  studentId: z.uuid(),
  year: z.number().int().min(2020).max(2100),
  subjectName: z.string().trim().min(2).max(100),
  score: z.number().min(0).max(100),
  category: z.string().trim().max(60).optional(),
  certificateNo: z.string().trim().max(80).optional(),
});

export const upsertAlumniProfileSchema = z.object({
  studentId: z.uuid(),
  activity: z.string().trim().max(120).optional(),
  institution: z.string().trim().max(160).optional(),
  contact: z.string().trim().max(80).optional(),
});

export const createTransferOutSchema = z.object({
  studentId: z.uuid(),
  date: z.string().min(8, "Tanggal pindah wajib diisi."),
  otherSchool: z.string().trim().min(2, "Sekolah tujuan wajib diisi.").max(160),
  reason: z.string().trim().min(3, "Alasan pindah wajib diisi.").max(400),
  letterNumber: z.string().trim().max(80).optional(),
});

export const createTransferInSchema = z.object({
  fullName: z.string().trim().min(2, "Nama siswa wajib diisi.").max(120),
  gender: z.enum(["L", "P"]),
  birthPlace: z.string().trim().max(80).optional(),
  birthDate: z.string().min(8, "Tanggal lahir wajib diisi."),
  nis: z.string().trim().max(30).optional(),
  nisn: z.string().trim().max(30).optional(),
  otherSchool: z.string().trim().min(2, "Sekolah asal wajib diisi.").max(160),
  date: z.string().min(8, "Tanggal masuk wajib diisi."),
  reason: z.string().trim().max(400).optional(),
  classGroupId: z.string().trim().optional(),
});
