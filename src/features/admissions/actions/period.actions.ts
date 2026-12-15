"use server";

import { revalidatePath } from "next/cache";
import {
  createPeriodSchema,
  updatePeriodStatusSchema,
} from "@/features/admissions/schemas/admission.schemas";
import {
  buildDefaultTracksForLevel,
  DEFAULT_REQUIRED_DOCS,
} from "@/features/admissions/utils/admission-helpers";
import type { Prisma } from "@/generated/prisma/client";
import { ActionError, createPermissionAction } from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

const manageAction = createPermissionAction(PERMISSIONS.ADMISSION_MANAGE);

export const createAdmissionPeriodAction = manageAction
  .inputSchema(createPeriodSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [school, academicYear, gradeLevel, existingSlug] = await Promise.all([
      prisma.school.findUniqueOrThrow({
        where: { id: ctx.schoolId },
        select: { slug: true, level: true },
      }),
      prisma.academicYear.findFirst({
        where: { id: parsedInput.academicYearId, schoolId: ctx.schoolId },
        select: { id: true },
      }),
      prisma.gradeLevel.findFirst({
        where: { id: parsedInput.gradeLevelId, schoolId: ctx.schoolId },
        select: { id: true },
      }),
      prisma.admissionPeriod.findFirst({
        where: { schoolId: ctx.schoolId, slug: parsedInput.slug },
        select: { id: true },
      }),
    ]);

    if (!academicYear || !gradeLevel) {
      throw new ActionError("Tahun ajaran atau tingkat masuk tidak ditemukan.");
    }
    if (existingSlug) {
      throw new ActionError(`Slug periode "${parsedInput.slug}" sudah dipakai di sekolah ini.`);
    }

    const tracks = buildDefaultTracksForLevel(school.level, parsedInput.capacity);
    const created = await prisma.$transaction(async (tx) => {
      const period = await tx.admissionPeriod.create({
        data: {
          schoolId: ctx.schoolId,
          academicYearId: parsedInput.academicYearId,
          gradeLevelId: parsedInput.gradeLevelId,
          name: parsedInput.name,
          slug: parsedInput.slug,
          capacity: parsedInput.capacity,
          openAt: new Date(`${parsedInput.openAt}T00:00:00.000Z`),
          closeAt: new Date(`${parsedInput.closeAt}T23:59:59.000Z`),
          requiredDocuments: DEFAULT_REQUIRED_DOCS as unknown as Prisma.InputJsonValue,
          status: "DRAFT",
        },
      });

      await tx.admissionTrack.createMany({
        data: tracks.map((t) => ({
          periodId: period.id,
          type: t.type,
          name: t.name,
          quotaPercent: t.quotaPercent,
          quotaCount: t.quotaCount,
        })),
      });

      return period;
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "CREATE_ADMISSION_PERIOD",
      entityType: "AdmissionPeriod",
      entityId: created.id,
      after: { name: created.name, capacity: created.capacity, tracksCount: tracks.length },
    });

    revalidatePath("/app/admissions");
    revalidatePath(`/spmb/${school.slug}`);
    return { periodId: created.id };
  });

export const updateAdmissionPeriodStatusAction = manageAction
  .inputSchema(updatePeriodStatusSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.admissionPeriod.findFirst({
      where: { id: parsedInput.periodId, schoolId: ctx.schoolId },
      include: { school: { select: { slug: true } } },
    });
    if (!existing) {
      throw new ActionError("Periode SPMB tidak ditemukan.");
    }

    await prisma.admissionPeriod.update({
      where: { id: existing.id },
      data: {
        status: parsedInput.status,
        announcementAt: parsedInput.status === "ANNOUNCED" ? new Date() : existing.announcementAt,
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "UPDATE_ADMISSION_PERIOD_STATUS",
      entityType: "AdmissionPeriod",
      entityId: existing.id,
      before: { status: existing.status },
      after: { status: parsedInput.status },
    });

    revalidatePath("/app/admissions");
    revalidatePath(`/spmb/${existing.school.slug}`);
    return { status: parsedInput.status };
  });
