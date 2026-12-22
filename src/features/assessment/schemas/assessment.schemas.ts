import { z } from "zod";

const dateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD.");

export const upsertAssessmentSchema = z.object({
  id: z.uuid().optional(),
  teachingAssignmentId: z.uuid(),
  termId: z.uuid(),
  title: z.string().trim().min(2, "Judul asesmen minimal 2 karakter.").max(120),
  purpose: z.enum(["FORMATIVE", "SUMMATIVE"]),
  domain: z.enum(["GENERAL", "KI3_KNOWLEDGE", "KI4_SKILL"]),
  componentKey: z.string().trim().max(40).optional().or(z.literal("")),
  technique: z.enum([
    "WRITTEN_TEST",
    "ORAL",
    "OBSERVATION",
    "PERFORMANCE",
    "PRODUCT",
    "PROJECT",
    "PORTFOLIO",
  ]),
  date: dateKeySchema,
  maxScore: z.number().min(1).max(1000).default(100),
  weight: z.number().min(0.1).max(100).default(1),
  objectiveIds: z.array(z.uuid()),
  parallelAssignmentIds: z.array(z.uuid()).optional(),
  syncToParallel: z.boolean().optional(),
});

export const assessmentFormSchema = z.object({
  id: z.uuid().optional(),
  teachingAssignmentId: z.uuid(),
  termId: z.uuid(),
  title: z.string().trim().min(2, "Judul penilaian minimal 2 karakter.").max(120),
  purpose: z.enum(["FORMATIVE", "SUMMATIVE"]),
  domain: z.enum(["GENERAL", "KI3_KNOWLEDGE", "KI4_SKILL"]),
  componentKey: z.string().trim().max(40),
  technique: z.enum([
    "WRITTEN_TEST",
    "ORAL",
    "OBSERVATION",
    "PERFORMANCE",
    "PRODUCT",
    "PROJECT",
    "PORTFOLIO",
  ]),
  date: dateKeySchema,
  maxScore: z.number().min(1, "Skor maksimal minimal 1.").max(1000, "Maksimal 1000."),
  weight: z.number().min(0.1, "Bobot minimal 0.1.").max(100, "Bobot maksimal 100."),
  objectiveIds: z.array(z.uuid()),
  parallelAssignmentIds: z.array(z.uuid()),
  syncToParallel: z.boolean(),
});

export type AssessmentFormValues = z.infer<typeof assessmentFormSchema>;

export const syncLevelTemplatesSchema = z.object({
  teachingAssignmentId: z.uuid(),
  termId: z.uuid(),
});

export const deleteAssessmentSchema = z.object({
  id: z.uuid(),
  teachingAssignmentId: z.uuid(),
});

export const saveAssessmentScoresSchema = z.object({
  teachingAssignmentId: z.uuid(),
  termId: z.uuid(),
  entries: z.array(
    z.object({
      assessmentId: z.uuid(),
      studentId: z.uuid(),
      enrollmentId: z.uuid(),
      score: z.number().min(0).max(1000).nullable(),
      qualitative: z.string().trim().max(24).nullable(),
      remedialScore: z.number().min(0).max(1000).nullable(),
      isExcused: z.boolean().default(false),
    })
  ),
});

export const createCocurricularActivitySchema = z.object({
  termId: z.uuid(),
  title: z.string().trim().min(3, "Nama kegiatan minimal 3 karakter.").max(140),
  theme: z.string().trim().max(120).optional().or(z.literal("")),
  form: z.enum(["CROSS_DISCIPLINARY", "SEVEN_HABITS", "P5RA", "OTHER"]),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  classGroupIds: z.array(z.uuid()).min(1, "Pilih minimal satu rombel."),
  dimensionCodes: z
    .array(z.string().trim().min(2))
    .min(1, "Pilih minimal satu dimensi profil lulusan."),
});

export type CocurricularFormValues = z.infer<typeof createCocurricularActivitySchema>;

export const updateCocurricularActivitySchema = createCocurricularActivitySchema.extend({
  id: z.uuid(),
});

export type UpdateCocurricularActivityInput = z.infer<
  typeof updateCocurricularActivitySchema
>;

export const deleteCocurricularActivitySchema = z.object({
  id: z.uuid(),
});

export const saveCocurricularAssessmentsSchema = z.object({
  activityId: z.uuid(),
  entries: z.array(
    z.object({
      studentId: z.uuid(),
      dimensionCode: z.string().trim().min(2),
      rating: z.string().trim().max(24),
    })
  ),
});

export const upsertExtracurricularSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(2, "Nama ekskul minimal 2 karakter.").max(100),
  description: z.string().trim().max(300).optional().or(z.literal("")),
  isMandatory: z.boolean().default(false),
  coachStaffId: z.uuid().optional().or(z.literal("")),
  externalCoachName: z.string().trim().max(100).optional().or(z.literal("")),
  schedule: z.string().trim().max(100).optional().or(z.literal("")),
});

export const extracurricularFormSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(2, "Nama ekskul minimal 2 karakter.").max(100),
  description: z.string().trim().max(300),
  isMandatory: z.boolean(),
  coachStaffId: z.uuid().or(z.literal("")),
  externalCoachName: z.string().trim().max(100),
  schedule: z.string().trim().max(100),
});

export type ExtracurricularFormValues = z.infer<typeof extracurricularFormSchema>;

export const addExtracurricularMembersSchema = z.object({
  extracurricularId: z.uuid(),
  academicYearId: z.uuid(),
  studentIds: z.array(z.uuid()).min(1, "Pilih minimal satu siswa."),
});

export const removeExtracurricularMemberSchema = z.object({
  memberId: z.uuid(),
});

export const saveExtracurricularAssessmentsSchema = z.object({
  extracurricularId: z.uuid(),
  termId: z.uuid(),
  entries: z.array(
    z.object({
      memberId: z.uuid(),
      predicate: z.string().trim().max(40),
      description: z.string().trim().max(300),
    })
  ),
});
