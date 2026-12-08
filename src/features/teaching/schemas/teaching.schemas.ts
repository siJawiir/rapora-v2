import { z } from "zod";

export const createTeachingObjectiveSchema = z.object({
  teachingAssignmentId: z.uuid(),
  code: z.string().trim().min(2, "Kode TP/KD minimal 2 karakter.").max(24),
  description: z
    .string()
    .trim()
    .min(5, "Deskripsi TP/KD minimal 5 karakter.")
    .max(400),
  shortDescription: z
    .string()
    .trim()
    .max(160)
    .optional()
    .or(z.literal("")),
  domain: z
    .enum(["GENERAL", "KI3_KNOWLEDGE", "KI4_SKILL"])
    .default("GENERAL"),
  kktp: z.number().min(0).max(100).nullable().optional(),
  termType: z.enum(["GANJIL", "GENAP"]).nullable().optional(),
});

export type CreateTeachingObjectiveInput = z.infer<
  typeof createTeachingObjectiveSchema
>;

export const deleteTeachingObjectiveSchema = z.object({
  teachingAssignmentId: z.uuid(),
  objectiveId: z.uuid(),
});

export type DeleteTeachingObjectiveInput = z.infer<
  typeof deleteTeachingObjectiveSchema
>;
