"use server";

import { revalidatePath } from "next/cache";
import {
  createReportPeriodSchema,
  submitSubjectGradingSchema,
  updateReportPeriodStatusSchema,
} from "@/features/report-cards/schemas/report-card.schemas";
import { parseDateKeyToUtc } from "@/lib/grading/policy-utils";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import {
  canCompileClassReport,
  canWriteTeachingAssignment,
  hasPermission,
  PERMISSIONS,
} from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const createReportPeriodAction = createAnyPermissionAction([
  PERMISSIONS.REPORT_APPROVE,
  PERMISSIONS.REPORT_PUBLISH,
  PERMISSIONS.SCHOOL_MANAGE,
  PERMISSIONS.CURRICULUM_MANAGE,
])
  .inputSchema(createReportPeriodSchema)
  .action(async ({ parsedInput, ctx }) => {
    const term = await prisma.term.findFirst({
      where: { id: parsedInput.termId, schoolId: ctx.schoolId },
      include: { academicYear: { select: { curriculumType: true } } },
    });
    if (!term) throw new ActionError("Semester tidak ditemukan.");

    const existing = await prisma.reportPeriod.findFirst({
      where: { termId: term.id, type: parsedInput.type },
      select: { id: true },
    });
    if (existing) {
      throw new ActionError(
        "Periode rapor dengan jenis tersebut sudah ada pada semester ini."
      );
    }

    let template = await prisma.reportTemplate.findFirst({
      where: { schoolId: ctx.schoolId, isDefault: true },
      select: { id: true },
    });
    template ??= await prisma.reportTemplate.findFirst({
      where: { schoolId: ctx.schoolId },
      select: { id: true },
    });
    if (!template) {
      const createdTpl = await prisma.reportTemplate.create({
        data: {
          schoolId: ctx.schoolId,
          name: "Template Rapor Standar",
          educationLevel: ctx.school.level as never,
          curriculumType: term.academicYear.curriculumType,
          config: {},
          isDefault: true,
        },
        select: { id: true },
      });
      template = createdTpl;
    }

    const period = await prisma.reportPeriod.create({
      data: {
        schoolId: ctx.schoolId,
        termId: term.id,
        type: parsedInput.type,
        name: parsedInput.name,
        inputStart: parseDateKeyToUtc(parsedInput.inputStart),
        inputEnd: parseDateKeyToUtc(parsedInput.inputEnd),
        issueDate: parseDateKeyToUtc(parsedInput.issueDate),
        issuePlace: parsedInput.issuePlace,
        templateId: template.id,
        status: "OPEN",
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "report_period.create",
      entityType: "ReportPeriod",
      entityId: period.id,
      after: { name: period.name, type: period.type },
    });

    revalidatePath("/app/report-cards");
    return { id: period.id };
  });

export const updateReportPeriodStatusAction = createAnyPermissionAction([
  PERMISSIONS.REPORT_APPROVE,
  PERMISSIONS.REPORT_PUBLISH,
  PERMISSIONS.SCHOOL_MANAGE,
])
  .inputSchema(updateReportPeriodStatusSchema)
  .action(async ({ parsedInput, ctx }) => {
    const period = await prisma.reportPeriod.findFirst({
      where: { id: parsedInput.periodId, schoolId: ctx.schoolId },
      select: { id: true, status: true, name: true },
    });
    if (!period) throw new ActionError("Periode rapor tidak ditemukan.");

    await prisma.reportPeriod.update({
      where: { id: period.id },
      data: { status: parsedInput.status },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "report_period.status",
      entityType: "ReportPeriod",
      entityId: period.id,
      before: { status: period.status },
      after: { status: parsedInput.status },
    });

    revalidatePath("/app/report-cards");
    return { id: period.id };
  });

export const submitSubjectGradingAction = createAnyPermissionAction([
  PERMISSIONS.ASSESSMENT_WRITE_OWN,
  PERMISSIONS.ASSESSMENT_MANAGE,
  PERMISSIONS.REPORT_COMPILE_OWN,
  PERMISSIONS.REPORT_APPROVE,
])
  .inputSchema(submitSubjectGradingSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [period, ta] = await Promise.all([
      prisma.reportPeriod.findFirst({
        where: { id: parsedInput.reportPeriodId, schoolId: ctx.schoolId },
        select: { id: true, status: true },
      }),
      prisma.teachingAssignment.findFirst({
        where: { id: parsedInput.teachingAssignmentId, schoolId: ctx.schoolId },
        select: { id: true, classGroupId: true },
      }),
    ]);
    if (!period || !ta) {
      throw new ActionError("Periode atau penugasan mengajar tidak ditemukan.");
    }
    if (period.status === "LOCKED" || period.status === "ARCHIVED") {
      throw new ActionError("Periode rapor sudah dikunci atau diarsipkan.");
    }

    const canSubmit =
      canWriteTeachingAssignment(ctx, ta.id) ||
      canCompileClassReport(ctx, ta.classGroupId) ||
      hasPermission(ctx, PERMISSIONS.REPORT_APPROVE);
    if (!canSubmit) {
      throw new ActionError("Anda tidak berhak mengubah status mapel ini.");
    }

    await prisma.subjectSubmission.upsert({
      where: {
        reportPeriodId_teachingAssignmentId: {
          reportPeriodId: period.id,
          teachingAssignmentId: ta.id,
        },
      },
      create: {
        reportPeriodId: period.id,
        teachingAssignmentId: ta.id,
        status: parsedInput.status,
        submittedAt: parsedInput.status === "SUBMITTED" ? new Date() : null,
        revisionNote: emptyToNull(parsedInput.revisionNote),
      },
      update: {
        status: parsedInput.status,
        submittedAt: parsedInput.status === "SUBMITTED" ? new Date() : null,
        revisionNote: emptyToNull(parsedInput.revisionNote),
      },
    });

    revalidatePath("/app/report-cards");
    return { status: parsedInput.status };
  });
