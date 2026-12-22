import type { AiSettingsFormValues } from "@/features/settings/schemas/ai-settings.schemas";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

export interface AiGenerationLogItem {
  id: string;
  feature: string;
  provider: string;
  model: string;
  userName: string;
  tokensTotal: number;
  latencyMs: number;
  createdAt: string;
}

export interface AiSettingsWorkspaceData {
  config: AiSettingsFormValues;
  telemetry: {
    monthCalls: number;
    totalTokens: number;
    avgLatencyMs: number;
    hasApiKey: boolean;
  };
  logs: AiGenerationLogItem[];
}

function parseTone(val: unknown): AiSettingsFormValues["aiTone"] {
  if (val === "ISLAMI" || val === "NETRAL" || val === "KRISTIANI") {
    return val;
  }
  return "HANGAT_PAUD";
}

export async function getAiSettingsWorkspaceData(
  schoolId: string
): Promise<AiSettingsWorkspaceData> {
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const [school, agg, recentLogs] = await Promise.all([
    prisma.school.findUniqueOrThrow({
      where: { id: schoolId },
      select: { settings: true },
    }),
    prisma.aiGeneration.aggregate({
      where: { schoolId, createdAt: { gte: monthStart } },
      _count: { id: true },
      _sum: { tokensIn: true, tokensOut: true },
      _avg: { latencyMs: true },
    }),
    prisma.aiGeneration.findMany({
      where: { schoolId },
      orderBy: { createdAt: "desc" },
      take: 60,
      select: {
        id: true,
        feature: true,
        provider: true,
        model: true,
        tokensIn: true,
        tokensOut: true,
        latencyMs: true,
        createdAt: true,
        user: { select: { name: true } },
      },
    }),
  ]);

  const raw: Prisma.JsonValue = school.settings;
  const obj = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};

  return {
    config: {
      aiTone: parseTone(obj.aiTone),
      aiMonthlyQuota: typeof obj.aiMonthlyQuota === "number" ? obj.aiMonthlyQuota : 500,
      aiEnabled: obj.aiEnabled !== false,
    },
    telemetry: {
      monthCalls: agg._count.id,
      totalTokens: (agg._sum.tokensIn ?? 0) + (agg._sum.tokensOut ?? 0),
      avgLatencyMs: Math.round(agg._avg.latencyMs ?? 0),
      hasApiKey: Boolean(process.env.DEEPSEEK_API_KEY),
    },
    logs: recentLogs.map((l) => ({
      id: l.id,
      feature: l.feature,
      provider: l.provider,
      model: l.model,
      userName: l.user.name,
      tokensTotal: l.tokensIn + l.tokensOut,
      latencyMs: l.latencyMs,
      createdAt: l.createdAt.toISOString().replace("T", " ").slice(0, 16),
    })),
  };
}
