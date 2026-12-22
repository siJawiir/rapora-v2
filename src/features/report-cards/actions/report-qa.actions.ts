"use server";

import { z } from "zod";
import {
  auditReportCardsDeterministic,
  type ReportQaAuditResult,
} from "@/features/report-cards/utils/report-qa-helpers";
import { ActionError, createAnyPermissionAction } from "@/server/actions/safe-action";
import { executeSchoolAiTask } from "@/server/ai/execute-task";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma } from "@/server/db/prisma";

const qaSchema = z.object({
  reportCardIds: z.array(z.uuid()).min(1, "Minimal 1 rapor untuk diperiksa."),
});

const aiQaSummarySchema = z.object({
  summary: z.string(),
});

const qaAction = createAnyPermissionAction([
  PERMISSIONS.REPORT_COMPILE_OWN,
  PERMISSIONS.REPORT_APPROVE,
  PERMISSIONS.REPORT_PUBLISH,
]);

export const runReportCardsQaAction = qaAction
  .inputSchema(qaSchema)
  .action(async ({ parsedInput, ctx }): Promise<ReportQaAuditResult> => {
    const cards = await prisma.reportCard.findMany({
      where: {
        id: { in: parsedInput.reportCardIds },
        schoolId: ctx.schoolId,
      },
      select: {
        id: true,
        homeroomNote: true,
        student: { select: { fullName: true } },
        subjects: {
          select: {
            description: true,
            knowledgeDescription: true,
            skillDescription: true,
            subject: { select: { name: true } },
          },
        },
      },
    });

    if (cards.length === 0) {
      throw new ActionError("Data rapor tidak ditemukan.");
    }

    const baseAudit = auditReportCardsDeterministic(
      cards.map((c) => ({
        id: c.id,
        fullName: c.student.fullName,
        homeroomNote: c.homeroomNote,
        subjects: c.subjects.map((s) => ({
          subjectName: s.subject.name,
          description: s.description ?? s.knowledgeDescription ?? s.skillDescription,
        })),
      }))
    );

    if (!process.env.DEEPSEEK_API_KEY) {
      return baseAudit;
    }

    try {
      const prompt = [
        `Evaluasi mutu narasi ${baseAudit.totalChecked} rapor dalam 1 rombel.`,
        `Kesiapan tanpa temuan: ${baseAudit.readyCount}/${baseAudit.totalChecked} (${baseAudit.readinessPercent}%).`,
        `Temuan: ${baseAudit.issues.length} isu (catatan kosong: ${baseAudit.issues.filter((i) => i.category === "EMPTY_NOTE").length}, salah nama: ${baseAudit.issues.filter((i) => i.category === "WRONG_NAME").length}, duplikasi: ${baseAudit.issues.filter((i) => i.category === "DUPLICATE_NOTE").length}).`,
        "Berikan ringkasan editorial singkat (2 kalimat) untuk membantu wali kelas merapikan rapor sebelum diajukan.",
      ].join("\n");

      const aiRes = await executeSchoolAiTask({
        schoolId: ctx.schoolId,
        userId: ctx.userId,
        feature: "REPORT_QA",
        system:
          "Anda adalah editor penjamin mutu rapor sekolah di Indonesia. Berikan ringkasan evaluatif yang singkat dan konstruktif tanpa menyebut nama siswa.",
        prompt,
        schema: aiQaSummarySchema,
        entityType: "ReportCard",
        inputSummary: {
          totalChecked: baseAudit.totalChecked,
          issuesCount: baseAudit.issues.length,
        },
      });

      return {
        ...baseAudit,
        aiSummary: aiRes.output.summary,
        usedAi: true,
      };
    } catch {
      return baseAudit;
    }
  });
