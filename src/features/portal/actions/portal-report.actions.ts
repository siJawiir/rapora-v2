"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  acknowledgeReportCardSchema,
  explainReportCardAiSchema,
} from "@/features/portal/schemas/portal.schemas";
import { emptyToNull } from "@/lib/utils";
import { ActionError, authedActionClient } from "@/server/actions/safe-action";
import { generateStructuredAi } from "@/server/ai/gateway";
import { canAccessStudent } from "@/server/authz/permissions";
import { prisma } from "@/server/db/prisma";

const parentExplainerSchema = z.object({
  summary: z.string().min(15).max(600),
  homeTips: z.array(z.string().min(5).max(200)).min(1).max(3),
});

export const acknowledgeReportCardAction = authedActionClient
  .inputSchema(acknowledgeReportCardSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.guardianId) {
      throw new ActionError("Hanya akun Orang Tua/Wali yang dapat menandai terima rapor.");
    }
    const rc = await prisma.reportCard.findFirst({
      where: {
        id: parsedInput.reportCardId,
        schoolId: ctx.schoolId,
        status: "PUBLISHED",
      },
      select: { id: true, studentId: true },
    });
    if (!rc) throw new ActionError("Rapor terbit tidak ditemukan.");
    if (!canAccessStudent(ctx, rc.studentId)) {
      throw new ActionError("Anda tidak berhak mengakses rapor ini.");
    }

    await prisma.reportAcknowledgement.upsert({
      where: {
        reportCardId_guardianId: {
          reportCardId: rc.id,
          guardianId: ctx.guardianId,
        },
      },
      create: {
        reportCardId: rc.id,
        guardianId: ctx.guardianId,
        comment: emptyToNull(parsedInput.comment),
      },
      update: {
        comment: emptyToNull(parsedInput.comment),
        acknowledgedAt: new Date(),
      },
    });

    revalidatePath("/portal/report-cards");
    revalidatePath("/app/report-cards");
    return { id: rc.id };
  });

export const explainReportCardAiAction = authedActionClient
  .inputSchema(explainReportCardAiSchema)
  .action(async ({ parsedInput, ctx }) => {
    const rc = await prisma.reportCard.findFirst({
      where: {
        id: parsedInput.reportCardId,
        schoolId: ctx.schoolId,
        status: "PUBLISHED",
      },
      include: {
        student: { select: { id: true, fullName: true, nickname: true } },
        subjects: {
          include: { subject: { select: { name: true } } },
          orderBy: { reportOrder: "asc" },
        },
        cocurricular: { select: { description: true } },
      },
    });
    if (!rc) throw new ActionError("Rapor terbit tidak ditemukan.");
    if (!canAccessStudent(ctx, rc.student.id)) {
      throw new ActionError("Anda tidak berhak mengakses rapor ini.");
    }

    const callName =
      emptyToNull(rc.student.nickname) ??
      rc.student.fullName.trim().split(/\s+/).at(0) ??
      rc.student.fullName;

    const scores = rc.subjects
      .map((s) => {
        const val = s.finalScore ?? s.knowledgeScore;
        return `${s.subject.name}: ${val !== null ? Number(val) : "-"}`;
      })
      .join(", ");

    const prompt = [
      `Jelaskan hasil rapor anak bernama ${callName} kepada orang tua dengan bahasa sehari-hari yang hangat, positif, dan mudah dipahami.`,
      `Nilai mapel: ${scores || "Belum ada nilai"}.`,
      rc.cocurricular?.description ? `Kokurikuler: ${rc.cocurricular.description}` : "",
      rc.homeroomNote ? `Catatan wali kelas: ${rc.homeroomNote}` : "",
      "Berikan ringkasan kekuatan serta 2 saran aktivitas praktis pendampingan di rumah.",
    ]
      .filter(Boolean)
      .join("\n");

    let aiResult: Awaited<ReturnType<typeof generateStructuredAi<typeof parentExplainerSchema>>>;
    try {
      aiResult = await generateStructuredAi({
        system: "Anda adalah konselor pendidikan ramah yang menjelaskan capaian belajar anak kepada orang tua.",
        prompt,
        schema: parentExplainerSchema,
        piiEntities: [{ role: "SISWA", name: callName }],
      });
    } catch (err) {
      throw new ActionError(
        err instanceof Error
          ? err.message
          : "Gagal membuat penjelasan AI. Pastikan DEEPSEEK_API_KEY aktif."
      );
    }

    await prisma.aiGeneration.create({
      data: {
        schoolId: ctx.schoolId,
        userId: ctx.userId,
        feature: "PARENT_EXPLAINER",
        provider: aiResult.provider,
        model: aiResult.modelId,
        promptVersion: 1,
        input: { reportCardId: rc.id },
        output: aiResult.output.summary,
        tokensIn: aiResult.tokensIn,
        tokensOut: aiResult.tokensOut,
        latencyMs: aiResult.latencyMs,
        outcome: "PENDING",
        entityType: "ReportCard",
        entityId: rc.id,
      },
    });

    return aiResult.output;
  });
