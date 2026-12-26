import { z } from "zod";

const dateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD.");

export const createReportPeriodSchema = z.object({
  termId: z.uuid(),
  type: z.enum(["MID_TERM", "END_TERM", "END_YEAR"]),
  name: z.string().trim().min(3, "Nama periode minimal 3 karakter.").max(100),
  inputStart: dateKeySchema,
  inputEnd: dateKeySchema,
  issueDate: dateKeySchema,
  issuePlace: z.string().trim().min(2, "Kota/tempat terbit wajib diisi.").max(80),
});

export type CreateReportPeriodFormValues = z.infer<typeof createReportPeriodSchema>;

export const updateReportPeriodStatusSchema = z.object({
  periodId: z.uuid(),
  status: z.enum(["DRAFT", "OPEN", "LOCKED", "PUBLISHED", "ARCHIVED"]),
});

export const submitSubjectGradingSchema = z.object({
  reportPeriodId: z.uuid(),
  teachingAssignmentId: z.uuid(),
  status: z.enum(["SUBMITTED", "REVISION_REQUESTED", "IN_PROGRESS"]),
  revisionNote: z.string().trim().max(300).optional().or(z.literal("")),
});

export const compileClassReportCardsSchema = z.object({
  reportPeriodId: z.uuid(),
  classGroupId: z.uuid(),
});

export const updateReportCardDetailsSchema = z.object({
  reportCardId: z.uuid(),
  homeroomNote: z.string().trim().max(1000).optional().or(z.literal("")),
  sickDays: z.number().int().min(0).max(365),
  permitDays: z.number().int().min(0).max(365),
  absentDays: z.number().int().min(0).max(365),
  heightCm: z.number().min(30, "Tinggi badan minimal 30 cm.").max(250, "Tinggi badan maksimal 250 cm.").nullable().optional(),
  weightKg: z.number().min(3, "Berat badan minimal 3 kg.").max(200, "Berat badan maksimal 200 kg.").nullable().optional(),
  spiritualPredicate: z.string().trim().max(40).optional().or(z.literal("")),
  spiritualDescription: z.string().trim().max(600).optional().or(z.literal("")),
  socialPredicate: z.string().trim().max(40).optional().or(z.literal("")),
  socialDescription: z.string().trim().max(600).optional().or(z.literal("")),
  subjectDescriptions: z.array(
    z.object({
      id: z.uuid(),
      description: z.string().trim().max(1000).optional().or(z.literal("")),
      knowledgeDescription: z.string().trim().max(1000).optional().or(z.literal("")),
      skillDescription: z.string().trim().max(1000).optional().or(z.literal("")),
    })
  ),
});

export const transitionReportCardsSchema = z.object({
  reportCardIds: z.array(z.uuid()).min(1, "Pilih minimal satu rapor."),
  toStatus: z.enum([
    "DRAFT",
    "IN_REVIEW",
    "REVISION_REQUESTED",
    "SUBMITTED",
    "APPROVED",
    "PUBLISHED",
  ]),
  note: z.string().trim().max(400).optional().or(z.literal("")),
});

export const generateHomeroomNoteAiSchema = z.object({
  reportCardId: z.uuid(),
});
