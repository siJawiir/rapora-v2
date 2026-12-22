import "server-only";
import { type z } from "zod";
import { type AiFeature } from "@/generated/prisma/client";
import {
  generateStructuredAi,
  TONE_INSTRUCTIONS,
  type SchoolAiTone,
} from "@/server/ai/gateway";
import { prisma } from "@/server/db/prisma";

interface SchoolAiSettings {
  aiEnabled?: boolean;
  aiMonthlyQuota?: number;
  aiTone?: SchoolAiTone;
}

export interface ExecuteSchoolAiResult<T> {
  output: T;
  tone: SchoolAiTone;
  tokensIn: number;
  tokensOut: number;
  latencyMs: number;
}

/**
 * Centralized AI task gateway enforcing school `aiEnabled`, monthly quota
 * (`aiMonthlyQuota`), `aiTone` system instructions, timeout, safe
 * depseudonymization, and accurate `AiGeneration` telemetry logging.
 */
export async function executeSchoolAiTask<TSchema extends z.ZodType>(args: {
  schoolId: string;
  userId: string;
  feature: AiFeature;
  system: string;
  prompt: string;
  schema: TSchema;
  entityType?: string;
  entityId?: string;
  inputSummary?: Record<string, unknown>;
  piiEntities?: { role: "SISWA" | "GURU" | "WALI"; name: string }[];
  timeoutMs?: number;
}): Promise<ExecuteSchoolAiResult<z.infer<TSchema>>> {
  const school = await prisma.school.findUnique({
    where: { id: args.schoolId },
    select: { settings: true },
  });

  const rawSettings =
    school?.settings && typeof school.settings === "object"
      ? (school.settings as SchoolAiSettings)
      : {};

  if (rawSettings.aiEnabled === false) {
    throw new Error("Fitur AI sedang dinonaktifkan oleh administrator sekolah.");
  }

  const monthlyQuota =
    typeof rawSettings.aiMonthlyQuota === "number" &&
    rawSettings.aiMonthlyQuota > 0
      ? rawSettings.aiMonthlyQuota
      : null;

  if (monthlyQuota !== null) {
    const startOfMonth = new Date();
    startOfMonth.setUTCDate(1);
    startOfMonth.setUTCHours(0, 0, 0, 0);

    const usedThisMonth = await prisma.aiGeneration.count({
      where: {
        schoolId: args.schoolId,
        createdAt: { gte: startOfMonth },
      },
    });

    if (usedThisMonth >= monthlyQuota) {
      throw new Error(
        `Kuota AI bulanan sekolah (${monthlyQuota} permintaan) telah tercapai.`
      );
    }
  }

  const tone: SchoolAiTone = rawSettings.aiTone ?? "NETRAL";
  const systemWithTone = `${args.system}\n\n${TONE_INSTRUCTIONS[tone]}`;

  const aiResult = await generateStructuredAi({
    system: systemWithTone,
    prompt: args.prompt,
    schema: args.schema,
    piiEntities: args.piiEntities,
    timeoutMs: args.timeoutMs,
  });

  await prisma.aiGeneration.create({
    data: {
      schoolId: args.schoolId,
      userId: args.userId,
      feature: args.feature,
      provider: aiResult.provider,
      model: aiResult.modelId,
      promptVersion: 1,
      input: (args.inputSummary ?? { feature: args.feature }) as object,
      output:
        typeof aiResult.output === "string"
          ? aiResult.output
          : JSON.stringify(aiResult.output),
      tokensIn: aiResult.tokensIn,
      tokensOut: aiResult.tokensOut,
      latencyMs: aiResult.latencyMs,
      entityType: args.entityType ?? null,
      entityId: args.entityId ?? null,
    },
  });

  return {
    output: aiResult.output,
    tone,
    tokensIn: aiResult.tokensIn,
    tokensOut: aiResult.tokensOut,
    latencyMs: aiResult.latencyMs,
  };
}
