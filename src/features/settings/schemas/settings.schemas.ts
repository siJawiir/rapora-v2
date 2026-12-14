import { z } from "zod";

export const createAcademicYearSchema = z.object({
  name: z
    .string()
    .trim()
    .regex(
      /^\d{4}\/\d{4}$/,
      "Format tahun ajaran harus YYYY/YYYY, mis. 2027/2028."
    ),
  curriculumType: z.enum(["KURIKULUM_NASIONAL", "KURIKULUM_2013", "CUSTOM"]),
  activateNow: z.boolean(),
});

export type CreateAcademicYearInput = z.infer<typeof createAcademicYearSchema>;

export const activateTermSchema = z.object({
  termId: z.uuid(),
});

export const subjectSchema = z.object({
  id: z.uuid().optional(),
  code: z.string().trim().min(2, "Kode minimal 2 karakter.").max(20),
  name: z
    .string()
    .trim()
    .min(2, "Nama mata pelajaran minimal 2 karakter.")
    .max(120),
  shortName: z.string().trim().max(40).optional().or(z.literal("")),
  kind: z.enum(["SUBJECT", "PAUD_ELEMENT", "PROGRAM"]),
  group: z.enum([
    "GENERAL",
    "GROUP_A",
    "GROUP_B",
    "GROUP_C_PEMINATAN",
    "PAI_MADRASAH",
    "ELECTIVE",
    "LOCAL_CONTENT",
    "VOCATIONAL",
    "RELIGION",
  ]),
  isHomeroomDefault: z.boolean(),
});

export type SubjectInput = z.infer<typeof subjectSchema>;

export const toggleSubjectStatusSchema = z.object({
  id: z.uuid(),
  status: z.enum(["ACTIVE", "ARCHIVED"]),
});

export const updatePolicyKktpSchema = z.object({
  id: z.uuid(),
  defaultKktp: z.number().min(0).max(100).nullable(),
});

export const createLearningObjectiveSchema = z.object({
  id: z.uuid().optional(),
  subjectId: z.uuid("Pilih mata pelajaran."),
  gradeLevelId: z.uuid("Pilih tingkat kelas."),
  termType: z.enum(["GANJIL", "GENAP", "ALL"]),
  domain: z.enum(["GENERAL", "KI3_KNOWLEDGE", "KI4_SKILL"]),
  code: z.string().trim().min(2, "Kode TP/KD wajib diisi.").max(30),
  description: z.string().trim().min(5, "Deskripsi TP/KD minimal 5 karakter."),
  shortDescription: z.string().trim().max(160).optional().or(z.literal("")),
  kktp: z.number().min(0).max(100).nullable().optional(),
});

export type LearningObjectiveInput = z.infer<
  typeof createLearningObjectiveSchema
>;

export const deleteLearningObjectiveSchema = z.object({
  id: z.uuid(),
});

export const gradeSubjectSchema = z.object({
  id: z.uuid().optional(),
  academicYearId: z.uuid("Tahun ajaran wajib diisi."),
  gradeLevelId: z.uuid("Tingkat kelas wajib dipilih."),
  subjectId: z.uuid("Mata pelajaran wajib dipilih."),
  gradingPolicyId: z.uuid("Kebijakan nilai wajib dipilih."),
  curriculumType: z.enum(["KURIKULUM_NASIONAL", "KURIKULUM_2013", "CUSTOM"]),
  kkm: z.number().min(0).max(100).nullable(),
  weeklyHours: z.number().int().min(1).max(40).nullable(),
  reportOrder: z.number().int().min(1).max(200),
  isMandatory: z.boolean(),
});

export type GradeSubjectInput = z.infer<typeof gradeSubjectSchema>;

export const deleteGradeSubjectSchema = z.object({
  id: z.uuid(),
});

export const copyGradeSubjectsSchema = z.object({
  academicYearId: z.uuid(),
  fromGradeLevelId: z.uuid("Pilih tingkat sumber."),
  toGradeLevelId: z.uuid("Pilih tingkat tujuan."),
});

export const seedGradeSubjectsSchema = z.object({
  academicYearId: z.uuid(),
  gradeLevelId: z.uuid(),
});

export const copyObjectivesSchema = z.object({
  subjectId: z.uuid("Pilih mata pelajaran."),
  fromGradeLevelId: z.uuid("Pilih tingkat sumber."),
  toGradeLevelId: z.uuid("Pilih tingkat tujuan."),
});

export const createInvitationSchema = z.object({
  roleId: z.uuid("Pilih peran."),
  channel: z.enum(["EMAIL", "WHATSAPP", "CODE"]),
  target: z.string().trim().min(3, "Masukkan email atau nomor HP tujuan."),
  staffId: z.uuid().optional().or(z.literal("")),
  studentId: z.uuid().optional().or(z.literal("")),
  guardianId: z.uuid().optional().or(z.literal("")),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;

export const acceptInvitationSchema = z.object({
  token: z.string().trim().min(10, "Token undangan tidak valid."),
  name: z.string().trim().min(3, "Nama lengkap minimal 3 karakter."),
  email: z.email("Format email tidak valid."),
  password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(72),
});
