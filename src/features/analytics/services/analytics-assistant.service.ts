import { z } from "zod";
import { getAnalyticsWorkspaceData } from "@/features/analytics/repositories/analytics-workspace.repository";
import type { AnalyticsAssistantReply } from "@/features/analytics/types/analytics.types";
import { buildFallbackAssistantReply } from "@/features/analytics/utils/ews-engine";
import { generateStructuredAi } from "@/server/ai/gateway";
import { prisma } from "@/server/db/prisma";

const assistantOutputSchema = z.object({
  answer: z.string(),
  highlights: z.array(z.string()).min(1).max(4),
  nextActions: z.array(z.string()).min(1).max(3),
});

export async function askAnalyticsAssistant(args: {
  schoolId: string;
  userId: string;
  question: string;
  classGroupId?: string;
  allowedClassGroupIds?: readonly string[] | null;
}): Promise<AnalyticsAssistantReply> {
  const workspace = await getAnalyticsWorkspaceData({
    schoolId: args.schoolId,
    classGroupId: args.classGroupId,
    allowedClassGroupIds: args.allowedClassGroupIds,
  });

  const snapshot = {
    isEarlyChildhood: workspace.school.isEarlyChildhood,
    averageAttendanceRate: workspace.overview.averageAttendanceRate,
    openHighEws: workspace.overview.openHighEwsCount,
    openMediumEws: workspace.overview.openMediumEwsCount,
    subjectDistribution: workspace.subjectDistribution,
    classReportProgress: workspace.classReportProgress,
    weakObjectives: workspace.weakObjectives,
  };

  if (!workspace.aiUsage.aiEnabled || !process.env.DEEPSEEK_API_KEY) {
    return buildFallbackAssistantReply(args.question, snapshot);
  }

  const aggregatedPrompt = [
    `Pertanyaan kepala sekolah/guru: "${args.question}"`,
    `Jenjang: ${workspace.school.level}, Semester: ${workspace.activeTermName}`,
    `Kehadiran rata-rata 30 hari: ${workspace.overview.averageAttendanceRate}%, total siswa dipantau: ${workspace.overview.totalStudentsEvaluated}`,
    `EWS terbuka: ${workspace.overview.openHighEwsCount} risiko tinggi, ${workspace.overview.openMediumEwsCount} risiko sedang.`,
    `Progres rapor: ${workspace.overview.publishedReportCards}/${workspace.overview.totalReportCards} terbit (${workspace.overview.reportPublishedRate}%).`,
    `Top 5 TP butuh penguatan: ${workspace.weakObjectives.map((w) => `${w.code} ${w.subjectName} (${w.strugglingRatePercent}% perlu bimbingan)`).join("; ") || "Belum ada data."}`,
    `Ringkasan mapel/elemen: ${workspace.subjectDistribution.slice(0, 6).map((s) => `${s.subjectName}: ${s.totalScores} nilai (BB=${s.bbCount}, BSB=${s.bsbCount}, avg=${s.averageScore ?? "-"})`).join("; ")}`,
    "Jawab ringkas, akurat sesuai angka agregat di atas (jangan mengarang angka lain), tanpa menyebut nama individu siswa.",
  ].join("\n");

  try {
    const aiRes = await generateStructuredAi({
      system:
        "Anda adalah asisten analitik pendidikan berbasis data agregat. Gunakan Bahasa Indonesia yang jernih, ringkas, dan dapat langsung ditindaklanjuti.",
      prompt: aggregatedPrompt,
      schema: assistantOutputSchema,
    });

    await prisma.aiGeneration.create({
      data: {
        schoolId: args.schoolId,
        userId: args.userId,
        feature: "ANALYTICS_ASSISTANT",
        provider: aiRes.provider,
        model: aiRes.modelId,
        promptVersion: 1,
        input: { question: args.question, classGroupId: workspace.selectedClassId },
        output: aiRes.output.answer,
        tokensIn: aiRes.tokensIn,
        tokensOut: aiRes.tokensOut,
        latencyMs: aiRes.latencyMs,
        outcome: "PENDING",
        entityType: "School",
        entityId: args.schoolId,
      },
    });

    return {
      answer: aiRes.output.answer,
      highlights: aiRes.output.highlights,
      nextActions: aiRes.output.nextActions,
      metricsUsed: ["attendanceTrend", "subjectDistribution", "reportProgress", "weakObjectives", "ewsInsights"],
      usedAi: true,
    };
  } catch {
    return buildFallbackAssistantReply(args.question, snapshot);
  }
}
