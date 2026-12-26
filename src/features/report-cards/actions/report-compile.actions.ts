"use server";

import { revalidatePath } from "next/cache";
import {
  compileClassReportCardsSchema,
  updateReportCardDetailsSchema,
} from "@/features/report-cards/schemas/report-card.schemas";
import { compileClassReportCardsService } from "@/features/report-cards/services/report-compile.service";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import {
  canCompileClassReport,
  hasPermission,
  PERMISSIONS,
} from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const compileClassReportCardsAction = createAnyPermissionAction([
  PERMISSIONS.REPORT_COMPILE_OWN,
  PERMISSIONS.REPORT_APPROVE,
  PERMISSIONS.REPORT_PUBLISH,
])
  .inputSchema(compileClassReportCardsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const canCompile =
      canCompileClassReport(ctx, parsedInput.classGroupId) ||
      hasPermission(ctx, PERMISSIONS.REPORT_APPROVE) ||
      hasPermission(ctx, PERMISSIONS.REPORT_PUBLISH);
    if (!canCompile) {
      throw new ActionError(
        "Anda hanya dapat mengompilasi rapor untuk rombel perwalian Anda."
      );
    }

    const result = await compileClassReportCardsService({
      schoolId: ctx.schoolId,
      schoolLevel: ctx.school.level,
      reportPeriodId: parsedInput.reportPeriodId,
      classGroupId: parsedInput.classGroupId,
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "report_card.compile_class",
      entityType: "ClassGroup",
      entityId: parsedInput.classGroupId,
      after: result,
    });

    revalidatePath("/app/report-cards");
    return result;
  });

export const updateReportCardDetailsAction = createAnyPermissionAction([
  PERMISSIONS.REPORT_COMPILE_OWN,
  PERMISSIONS.REPORT_APPROVE,
  PERMISSIONS.REPORT_PUBLISH,
])
  .inputSchema(updateReportCardDetailsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const rc = await prisma.reportCard.findFirst({
      where: { id: parsedInput.reportCardId, schoolId: ctx.schoolId },
      select: {
        id: true,
        studentId: true,
        classGroupId: true,
        status: true,
        reportPeriod: { select: { termId: true } },
      },
    });
    if (!rc) throw new ActionError("Data rapor tidak ditemukan.");
    if (rc.status === "PUBLISHED") {
      throw new ActionError(
        "Rapor yang sudah terbit harus dibuka kembali terlebih dahulu sebelum diubah."
      );
    }

    const canEdit =
      canCompileClassReport(ctx, rc.classGroupId) ||
      hasPermission(ctx, PERMISSIONS.REPORT_APPROVE) ||
      hasPermission(ctx, PERMISSIONS.REPORT_PUBLISH);
    if (!canEdit) {
      throw new ActionError("Anda tidak berhak menyunting rapor kelas ini.");
    }

    await prisma.$transaction(async (tx) => {
      await tx.reportCard.update({
        where: { id: rc.id },
        data: {
          homeroomNote: emptyToNull(parsedInput.homeroomNote),
          sickDays: parsedInput.sickDays,
          permitDays: parsedInput.permitDays,
          absentDays: parsedInput.absentDays,
          spiritualPredicate: emptyToNull(parsedInput.spiritualPredicate),
          spiritualDescription: emptyToNull(parsedInput.spiritualDescription),
          socialPredicate: emptyToNull(parsedInput.socialPredicate),
          socialDescription: emptyToNull(parsedInput.socialDescription),
        },
      });

      if (
        parsedInput.heightCm !== undefined ||
        parsedInput.weightKg !== undefined
      ) {
        const latestHealth = await tx.healthRecord.findFirst({
          where: {
            schoolId: ctx.schoolId,
            studentId: rc.studentId,
            termId: rc.reportPeriod.termId,
          },
          orderBy: [{ measuredAt: "desc" }, { updatedAt: "desc" }],
          select: { id: true },
        });
        const nextHeight = parsedInput.heightCm ?? null;
        const nextWeight = parsedInput.weightKg ?? null;

        if (latestHealth) {
          await tx.healthRecord.update({
            where: { id: latestHealth.id },
            data: { heightCm: nextHeight, weightKg: nextWeight },
          });
        } else if (nextHeight !== null || nextWeight !== null) {
          await tx.healthRecord.create({
            data: {
              schoolId: ctx.schoolId,
              studentId: rc.studentId,
              termId: rc.reportPeriod.termId,
              measuredAt: new Date(),
              heightCm: nextHeight,
              weightKg: nextWeight,
            },
          });
        }
      }

      for (const sub of parsedInput.subjectDescriptions) {
        await tx.reportCardSubject.updateMany({
          where: { id: sub.id, reportCardId: rc.id },
          data: {
            description: emptyToNull(sub.description),
            knowledgeDescription: emptyToNull(sub.knowledgeDescription),
            skillDescription: emptyToNull(sub.skillDescription),
            descriptionSource: "MANUAL",
          },
        });
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "report_card.update_details",
      entityType: "ReportCard",
      entityId: rc.id,
    });

    revalidatePath("/app/report-cards");
    return { id: rc.id };
  });
