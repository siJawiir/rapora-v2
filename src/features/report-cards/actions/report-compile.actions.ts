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
      select: { id: true, classGroupId: true, status: true },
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
