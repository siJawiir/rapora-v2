import { z } from "zod";

const dateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD.");

export const toggleHabitLogSchema = z.object({
  studentId: z.uuid(),
  date: dateKeySchema,
  habit: z.enum([
    "WAKE_EARLY",
    "WORSHIP",
    "EXERCISE",
    "HEALTHY_EATING",
    "LOVE_LEARNING",
    "SOCIALIZING",
    "SLEEP_EARLY",
  ]),
  done: z.boolean(),
});

export const submitPortalLeaveSchema = z.object({
  studentId: z.uuid(),
  type: z.enum(["SICK", "PERMIT"]),
  dateFrom: dateKeySchema,
  dateTo: dateKeySchema,
  reason: z.string().trim().min(3, "Alasan minimal 3 karakter.").max(300),
});

export const acknowledgeReportCardSchema = z.object({
  reportCardId: z.uuid(),
  comment: z.string().trim().max(500).optional().or(z.literal("")),
});

export const explainReportCardAiSchema = z.object({
  reportCardId: z.uuid(),
});

export const startGuardianThreadSchema = z.object({
  studentId: z.uuid(),
  subject: z.string().trim().min(3, "Subjek minimal 3 karakter.").max(120),
  body: z.string().trim().min(1, "Pesan tidak boleh kosong.").max(2000),
});

export const sendPortalMessageSchema = z.object({
  threadId: z.uuid(),
  body: z.string().trim().min(1, "Pesan tidak boleh kosong.").max(2000),
});
