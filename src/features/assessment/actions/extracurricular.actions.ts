"use server";

import { revalidatePath } from "next/cache";
import {
  addExtracurricularMembersSchema,
  removeExtracurricularMemberSchema,
  saveExtracurricularAssessmentsSchema,
  upsertExtracurricularSchema,
} from "@/features/assessment/schemas/assessment.schemas";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import { PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const upsertExtracurricularAction = createAnyPermissionAction([
  PERMISSIONS.EXTRACURRICULAR_MANAGE,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(upsertExtracurricularSchema)
  .action(async ({ parsedInput, ctx }) => {
    const coachStaffId = emptyToNull(parsedInput.coachStaffId);
    if (parsedInput.id) {
      const existing = await prisma.extracurricular.findFirst({
        where: { id: parsedInput.id, schoolId: ctx.schoolId },
        select: { id: true },
      });
      if (!existing) throw new ActionError("Ekstrakurikuler tidak ditemukan.");

      await prisma.extracurricular.update({
        where: { id: existing.id },
        data: {
          name: parsedInput.name,
          description: emptyToNull(parsedInput.description),
          isMandatory: parsedInput.isMandatory,
          coachStaffId,
          externalCoachName: emptyToNull(parsedInput.externalCoachName),
          schedule: emptyToNull(parsedInput.schedule),
        },
      });
      revalidatePath("/app/assessments");
      return { id: existing.id };
    }

    const created = await prisma.extracurricular.create({
      data: {
        schoolId: ctx.schoolId,
        name: parsedInput.name,
        description: emptyToNull(parsedInput.description),
        isMandatory: parsedInput.isMandatory,
        coachStaffId,
        externalCoachName: emptyToNull(parsedInput.externalCoachName),
        schedule: emptyToNull(parsedInput.schedule),
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "extracurricular.create",
      entityType: "Extracurricular",
      entityId: created.id,
      after: { name: created.name },
    });

    revalidatePath("/app/assessments");
    return { id: created.id };
  });

export const addExtracurricularMembersAction = createAnyPermissionAction([
  PERMISSIONS.EXTRACURRICULAR_MANAGE,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(addExtracurricularMembersSchema)
  .action(async ({ parsedInput, ctx }) => {
    const extra = await prisma.extracurricular.findFirst({
      where: { id: parsedInput.extracurricularId, schoolId: ctx.schoolId },
      select: { id: true },
    });
    if (!extra) throw new ActionError("Ekstrakurikuler tidak ditemukan.");

    const validStudents = await prisma.student.findMany({
      where: { id: { in: parsedInput.studentIds }, schoolId: ctx.schoolId },
      select: { id: true },
    });

    await prisma.$transaction(async (tx) => {
      for (const st of validStudents) {
        await tx.extracurricularMember.upsert({
          where: {
            extracurricularId_studentId_academicYearId: {
              extracurricularId: extra.id,
              studentId: st.id,
              academicYearId: parsedInput.academicYearId,
            },
          },
          create: {
            extracurricularId: extra.id,
            studentId: st.id,
            academicYearId: parsedInput.academicYearId,
          },
          update: {},
        });
      }
    });

    revalidatePath("/app/assessments");
    return { added: validStudents.length };
  });

export const removeExtracurricularMemberAction = createAnyPermissionAction([
  PERMISSIONS.EXTRACURRICULAR_MANAGE,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(removeExtracurricularMemberSchema)
  .action(async ({ parsedInput, ctx }) => {
    const member = await prisma.extracurricularMember.findFirst({
      where: {
        id: parsedInput.memberId,
        extracurricular: { schoolId: ctx.schoolId },
      },
      select: { id: true },
    });
    if (!member) throw new ActionError("Anggota ekskul tidak ditemukan.");

    await prisma.extracurricularMember.delete({ where: { id: member.id } });
    revalidatePath("/app/assessments");
    return { id: member.id };
  });

export const saveExtracurricularAssessmentsAction = createAnyPermissionAction([
  PERMISSIONS.EXTRACURRICULAR_MANAGE,
  PERMISSIONS.ASSESSMENT_WRITE_OWN,
  PERMISSIONS.ASSESSMENT_MANAGE,
])
  .inputSchema(saveExtracurricularAssessmentsSchema)
  .action(async ({ parsedInput, ctx }) => {
    const validMembers = await prisma.extracurricularMember.findMany({
      where: {
        extracurricularId: parsedInput.extracurricularId,
        extracurricular: { schoolId: ctx.schoolId },
      },
      select: { id: true },
    });
    const memberSet = new Set(validMembers.map((m) => m.id));
    const validEntries = parsedInput.entries.filter((e) =>
      memberSet.has(e.memberId)
    );

    await prisma.$transaction(async (tx) => {
      for (const entry of validEntries) {
        const pred = entry.predicate.trim();
        if (!pred) {
          await tx.extracurricularAssessment.deleteMany({
            where: { memberId: entry.memberId, termId: parsedInput.termId },
          });
          continue;
        }
        await tx.extracurricularAssessment.upsert({
          where: {
            memberId_termId: {
              memberId: entry.memberId,
              termId: parsedInput.termId,
            },
          },
          create: {
            memberId: entry.memberId,
            termId: parsedInput.termId,
            predicate: pred,
            description: emptyToNull(entry.description),
          },
          update: {
            predicate: pred,
            description: emptyToNull(entry.description),
          },
        });
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "extracurricular_assessment.save",
      entityType: "Extracurricular",
      entityId: parsedInput.extracurricularId,
      after: { termId: parsedInput.termId, savedCount: validEntries.length },
    });

    revalidatePath("/app/assessments");
    return { savedCount: validEntries.length };
  });
