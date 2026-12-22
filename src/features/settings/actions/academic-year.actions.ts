"use server";

import { revalidatePath } from "next/cache";
import {
  activateTermSchema,
  createAcademicYearSchema,
} from "@/features/settings/schemas/settings.schemas";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { cacheTags, revalidateTags } from "@/server/cache/tags";
import { prisma, recordAuditLog } from "@/server/db/prisma";

const ACADEMIC_YEAR_PERMISSIONS = [
  PERMISSIONS.SCHOOL_MANAGE,
  PERMISSIONS.SETTINGS_MANAGE,
  PERMISSIONS.CURRICULUM_MANAGE,
] as const;

export const createAcademicYearAction = createAnyPermissionAction(
  ACADEMIC_YEAR_PERMISSIONS
)
  .inputSchema(createAcademicYearSchema)
  .action(async ({ parsedInput, ctx }) => {
    const [startYearStr, endYearStr] = parsedInput.name.split("/");
    const startYear = Number(startYearStr);
    const endYear = Number(endYearStr);

    const existing = await prisma.academicYear.findFirst({
      where: { schoolId: ctx.schoolId, name: parsedInput.name },
    });
    if (existing) {
      throw new ActionError(`Tahun ajaran ${parsedInput.name} sudah ada.`);
    }

    const created = await prisma.$transaction(async (tx) => {
      if (parsedInput.activateNow) {
        await tx.academicYear.updateMany({
          where: { schoolId: ctx.schoolId, status: "ACTIVE" },
          data: { status: "CLOSED" },
        });
        await tx.term.updateMany({
          where: { schoolId: ctx.schoolId, status: "ACTIVE" },
          data: { status: "CLOSED" },
        });
      }

      const year = await tx.academicYear.create({
        data: {
          schoolId: ctx.schoolId,
          name: parsedInput.name,
          startYear,
          endYear,
          curriculumType: parsedInput.curriculumType,
          startDate: new Date(`${startYear}-07-13`),
          endDate: new Date(`${endYear}-06-18`),
          status: parsedInput.activateNow ? "ACTIVE" : "PLANNING",
        },
      });

      await tx.term.createMany({
        data: [
          {
            schoolId: ctx.schoolId,
            academicYearId: year.id,
            type: "GANJIL",
            name: "Semester Ganjil",
            startDate: new Date(`${startYear}-07-13`),
            endDate: new Date(`${startYear}-12-19`),
            status: parsedInput.activateNow ? "ACTIVE" : "PLANNING",
          },
          {
            schoolId: ctx.schoolId,
            academicYearId: year.id,
            type: "GENAP",
            name: "Semester Genap",
            startDate: new Date(`${endYear}-01-05`),
            endDate: new Date(`${endYear}-06-18`),
            status: "PLANNING",
          },
        ],
      });

      return year;
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "academic_year.create",
      entityType: "AcademicYear",
      entityId: created.id,
      after: { name: created.name, curriculumType: created.curriculumType },
    });

    revalidateTags([
      cacheTags.periods(ctx.schoolId),
      cacheTags.dashboard(ctx.schoolId),
    ]);
    revalidatePath("/app/settings/academic-years");
    return { id: created.id };
  });

export const activateTermAction = createAnyPermissionAction(
  ACADEMIC_YEAR_PERMISSIONS
)
  .inputSchema(activateTermSchema)
  .action(async ({ parsedInput, ctx }) => {
    const term = await prisma.term.findFirst({
      where: { id: parsedInput.termId, schoolId: ctx.schoolId },
    });
    if (!term) {
      throw new ActionError("Semester tidak ditemukan.");
    }

    await prisma.$transaction(async (tx) => {
      await tx.term.updateMany({
        where: { schoolId: ctx.schoolId, status: "ACTIVE" },
        data: { status: "CLOSED" },
      });
      await tx.academicYear.updateMany({
        where: { schoolId: ctx.schoolId, status: "ACTIVE" },
        data: { status: "CLOSED" },
      });
      await tx.academicYear.update({
        where: { id: term.academicYearId },
        data: { status: "ACTIVE" },
      });
      await tx.term.update({
        where: { id: term.id },
        data: { status: "ACTIVE" },
      });
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "term.activate",
      entityType: "Term",
      entityId: term.id,
    });

    revalidateTags([
      cacheTags.periods(ctx.schoolId),
      cacheTags.dashboard(ctx.schoolId),
    ]);
    revalidatePath("/app/settings/academic-years");
    return { id: term.id };
  });
