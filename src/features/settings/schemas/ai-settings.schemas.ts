import { z } from "zod";

export const aiSettingsFormSchema = z.object({
  aiTone: z.enum(["HANGAT_PAUD", "ISLAMI", "NETRAL", "KRISTIANI"]),
  aiMonthlyQuota: z
    .number()
    .int()
    .min(10, "Kuota bulanan minimal 10 panggilan.")
    .max(50000, "Kuota bulanan maksimal 50.000."),
  aiEnabled: z.boolean(),
});

export type AiSettingsFormValues = z.infer<typeof aiSettingsFormSchema>;
