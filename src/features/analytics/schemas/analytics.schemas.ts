import { z } from "zod";

export const scanEwsSchema = z.object({
  classGroupId: z.string().trim().optional(),
});

export const updateInsightStatusSchema = z.object({
  insightId: z.uuid(),
  status: z.enum(["OPEN", "ACKNOWLEDGED", "RESOLVED", "DISMISSED"]),
});

export const askAnalyticsAssistantSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, "Pertanyaan minimal 3 karakter.")
    .max(500, "Pertanyaan maksimal 500 karakter."),
  classGroupId: z.string().trim().optional(),
});

export const analyticsAssistantFormSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, "Tuliskan pertanyaan minimal 3 karakter.")
    .max(500, "Pertanyaan maksimal 500 karakter."),
});

export type AnalyticsAssistantFormValues = z.infer<typeof analyticsAssistantFormSchema>;
