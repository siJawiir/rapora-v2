"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  generateHomeroomNoteAiSchema,
  transitionReportCardsSchema,
} from "@/features/report-cards/schemas/report-card.schemas";
import { generateVerificationCode } from "@/features/report-cards/utils/report-card-helpers";
import { assertReportCardTransition } from "@/features/report-cards/workflow";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import { executeSchoolAiTask } from "@/server/ai/execute-task";
import {
  canCompileClassReport,
  hasPermission,
  PERMISSIONS,
} from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";
import { notifyUsers } from "@/server/notifications/dispatch";
import { resolveStudentAndGuardianRecipients } from "@/server/notifications/recipients";

const homeroomAiOutputSchema = z.object({
  homeroomNote: z.string().min(15).max(600),
});

function hasWorkflowPermission(
  ctx: Parameters<typeof hasPermission>[0] & Parameters<typeof canCompileClassReport>[0],
  classGroupId: string,
  toStatus: string
): boolean {
  if (toStatus === "APPROVED") return hasPermission(ctx, PERMISSIONS.REPORT_APPROVE);
  if (toStatus === "PUBLISHED") return hasPermission(ctx, PERMISSIONS.REPORT_PUBLISH);
  return (
    canCompileClassReport(ctx, classGroupId) ||
    hasPermission(ctx, PERMISSIONS.REPORT_APPROVE) ||
    hasPermission(ctx, PERMISSIONS.REPORT_PUBLISH)
  );
}

export const transitionReportCardsAction = createAnyPermissionAction([
  PERMISSIONS.REPORT_COMPILE_OWN,
  PERMISSIONS.REPORT_APPROVE,
  PERMISSIONS.REPORT_PUBLISH,
])
  .inputSchema(transitionReportCardsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const cards = await prisma.reportCard.findMany({
      where: {
        id: { in: parsedInput.reportCardIds },
        schoolId: ctx.schoolId,
      },
      select: {
        id: true,
        studentId: true,
        classGroupId: true,
        status: true,
        version: true,
        homeroomNote: true,
        sickDays: true,
        permitDays: true,
        absentDays: true,
        approvedById: true,
        approvedAt: true,
        publishedAt: true,
        verificationCode: true,
        subjects: { select: { id: true } },
      },
    });
    if (cards.length === 0) throw new ActionError("Data rapor tidak ditemukan.");

    const now = new Date();
    const isPublish = parsedInput.toStatus === "PUBLISHED";
    const isApprove = parsedInput.toStatus === "APPROVED";
    const note = emptyToNull(parsedInput.note);

    const prepared = cards.map((rc) => {
      if (!hasWorkflowPermission(ctx, rc.classGroupId, parsedInput.toStatus)) {
        throw new ActionError("Hak akses tidak mencukupi untuk transisi status ini.");
      }
      let incrementsVersion = false;
      try {
        incrementsVersion = assertReportCardTransition(
          rc.status,
          parsedInput.toStatus,
          parsedInput.note
        ).incrementsVersion;
      } catch (err) {
        throw new ActionError(
          err instanceof Error ? err.message : "Transisi status rapor tidak valid."
        );
      }
      const verificationCode =
        rc.verificationCode ?? (isPublish ? generateVerificationCode() : null);
      return { rc, incrementsVersion, verificationCode };
    });

    await prisma.$transaction(async (tx) => {
      await Promise.all(
        prepared.map(({ rc, incrementsVersion, verificationCode }) =>
          tx.reportCard.update({
            where: { id: rc.id },
            data: {
              status: parsedInput.toStatus,
              version: incrementsVersion ? rc.version + 1 : rc.version,
              approvedById: isApprove ? ctx.userId : rc.approvedById,
              approvedAt: isApprove ? now : rc.approvedAt,
              publishedAt: isPublish ? now : rc.publishedAt,
              verificationCode,
              snapshot: isPublish
                ? {
                    version: rc.version,
                    homeroomNote: rc.homeroomNote,
                    sickDays: rc.sickDays,
                    permitDays: rc.permitDays,
                    absentDays: rc.absentDays,
                    subjectCount: rc.subjects.length,
                  }
                : undefined,
            },
          })
        )
      );

      await tx.reportCardEvent.createMany({
        data: prepared.map(({ rc }) => ({
          reportCardId: rc.id,
          fromStatus: rc.status,
          toStatus: parsedInput.toStatus,
          actorId: ctx.userId,
          note,
        })),
      });
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: `report_card.transition_${parsedInput.toStatus.toLowerCase()}`,
      entityType: "ReportCard",
      entityId: cards[0].id,
      after: { toStatus: parsedInput.toStatus, updatedCount: prepared.length },
    });

    if (isPublish) {
      const recipientIds = await resolveStudentAndGuardianRecipients(
        ctx.schoolId,
        cards.map((c) => c.studentId)
      );
      await notifyUsers({
        schoolId: ctx.schoolId,
        userIds: recipientIds,
        excludeUserId: ctx.userId,
        type: "REPORT_PUBLISHED",
        title: "Rapor Digital Telah Terbit",
        body: "Rapor belajar anak Anda sudah resmi diterbitkan dan dapat dilihat di Portal.",
        link: "/portal/report-cards",
      });
    }

    revalidatePath("/app/report-cards");
    revalidatePath("/portal/report-cards");
    revalidatePath("/verify");
    return { updatedCount: prepared.length };
  });

export const generateHomeroomNoteAiAction = createAnyPermissionAction([
  PERMISSIONS.AI_USE,
  PERMISSIONS.REPORT_COMPILE_OWN,
  PERMISSIONS.REPORT_APPROVE,
])
  .inputSchema(generateHomeroomNoteAiSchema)
  .action(async ({ parsedInput, ctx }) => {
    const rc = await prisma.reportCard.findFirst({
      where: { id: parsedInput.reportCardId, schoolId: ctx.schoolId },
      select: {
        id: true,
        classGroupId: true,
        sickDays: true,
        permitDays: true,
        absentDays: true,
        student: { select: { fullName: true, nickname: true } },
        subjects: {
          select: {
            finalScore: true,
            knowledgeScore: true,
            subject: { select: { name: true } },
          },
          orderBy: { reportOrder: "asc" },
        },
        cocurricular: { select: { description: true } },
        extracurriculars: {
          select: {
            predicate: true,
            extracurricular: { select: { name: true } },
          },
        },
      },
    });
    if (!rc) throw new ActionError("Data rapor tidak ditemukan.");

    const canCompile =
      canCompileClassReport(ctx, rc.classGroupId) ||
      hasPermission(ctx, PERMISSIONS.REPORT_APPROVE);
    if (!canCompile) {
      throw new ActionError("Anda tidak berhak membuat draf AI untuk rapor ini.");
    }

    const callName =
      emptyToNull(rc.student.nickname) ??
      rc.student.fullName.trim().split(/\s+/).at(0) ??
      rc.student.fullName;

    const scoreSummary = rc.subjects
      .map((s) => {
        const val = s.finalScore ?? s.knowledgeScore;
        return `${s.subject.name}: ${val !== null ? Number(val) : "-"}`;
      })
      .join(", ");
    const extraSummary = rc.extracurriculars
      .map((e) => `${e.extracurricular.name} (${e.predicate})`)
      .join(", ");

    const prompt = [
      `Susun 1 paragraf singkat (2-3 kalimat) Catatan Wali Kelas untuk siswa bernama ${callName}.`,
      `Ringkasan nilai mapel: ${scoreSummary || "Belum lengkap"}.`,
      `Ketidakhadiran semester ini: Sakit ${rc.sickDays ?? 0} hari, Izin ${rc.permitDays ?? 0} hari, Alpa ${rc.absentDays ?? 0} hari.`,
      rc.cocurricular?.description ? `Kokurikuler: ${rc.cocurricular.description}` : "",
      extraSummary ? `Ekstrakurikuler: ${extraSummary}.` : "",
      "Fokus pada apresiasi kekuatan siswa, dorongan motivasi spesifik, dan bahasa hangat untuk orang tua.",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const aiResult = await executeSchoolAiTask({
        schoolId: ctx.schoolId,
        userId: ctx.userId,
        feature: "HOMEROOM_NOTE",
        system: "Anda adalah Wali Kelas berpengalaman di sekolah Indonesia.",
        prompt,
        schema: homeroomAiOutputSchema,
        entityType: "ReportCard",
        entityId: rc.id,
        inputSummary: { reportCardId: rc.id },
        piiEntities: [{ role: "SISWA", name: callName }],
      });
      return { note: aiResult.output.homeroomNote };
    } catch (err) {
      throw new ActionError(
        err instanceof Error
          ? err.message
          : "Gagal membuat draf catatan AI. Periksa konfigurasi DEEPSEEK_API_KEY."
      );
    }
  });
