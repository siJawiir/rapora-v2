"use server";

import { revalidatePath } from "next/cache";
import { saveClassAttendanceSchema } from "@/features/attendance/schemas/attendance.schemas";
import { parseDateKeyToUtcDate } from "@/features/attendance/utils/attendance-helpers";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import {
  canWriteClassAttendance,
  PERMISSIONS,
} from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const saveClassAttendanceAction = createAnyPermissionAction([
  PERMISSIONS.ATTENDANCE_WRITE_OWN,
  PERMISSIONS.ATTENDANCE_MANAGE,
])
  .inputSchema(saveClassAttendanceSchema)
  .action(async ({ parsedInput, ctx }) => {
    const classGroup = await prisma.classGroup.findFirst({
      where: { id: parsedInput.classGroupId, schoolId: ctx.schoolId },
      select: { id: true, name: true },
    });
    if (!classGroup) throw new ActionError("Rombel tidak ditemukan.");
    if (!canWriteClassAttendance(ctx, classGroup.id)) {
      throw new ActionError(
        "Anda hanya dapat mengisi absensi untuk rombel perwalian Anda."
      );
    }

    const dateUtc = parseDateKeyToUtcDate(parsedInput.date);
    const activeEnrollments = await prisma.enrollment.findMany({
      where: {
        schoolId: ctx.schoolId,
        classGroupId: classGroup.id,
        status: "ACTIVE",
      },
      select: { id: true, studentId: true },
    });

    const enrollmentStudentMap = new Map(
      activeEnrollments.map((en) => [en.id, en.studentId])
    );

    const validEntries = parsedInput.entries.filter(
      (entry) => enrollmentStudentMap.get(entry.enrollmentId) === entry.studentId
    );
    if (validEntries.length === 0) {
      throw new ActionError("Data siswa tidak cocok dengan rombel aktif.");
    }

    const existingRows = await prisma.attendance.findMany({
      where: {
        schoolId: ctx.schoolId,
        date: dateUtc,
        studentId: { in: validEntries.map((e) => e.studentId) },
      },
      select: { studentId: true, status: true, source: true },
    });
    const existingByStudent = new Map(
      existingRows.map((row) => [row.studentId, row])
    );

    await prisma.$transaction(async (tx) => {
      for (const entry of validEntries) {
        const prev = existingByStudent.get(entry.studentId);
        const keepLeaveSource =
          prev?.source === "LEAVE_REQUEST" && prev.status === entry.status;
        const nextSource = keepLeaveSource ? "LEAVE_REQUEST" : "MANUAL";

        await tx.attendance.upsert({
          where: {
            studentId_date: { studentId: entry.studentId, date: dateUtc },
          },
          create: {
            schoolId: ctx.schoolId,
            studentId: entry.studentId,
            enrollmentId: entry.enrollmentId,
            date: dateUtc,
            status: entry.status,
            note: emptyToNull(entry.note),
            source: "MANUAL",
            recordedById: ctx.userId,
          },
          update: {
            enrollmentId: entry.enrollmentId,
            status: entry.status,
            note: emptyToNull(entry.note),
            source: nextSource,
            recordedById: ctx.userId,
          },
        });
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "attendance.save_daily",
      entityType: "ClassGroup",
      entityId: classGroup.id,
      after: {
        className: classGroup.name,
        date: parsedInput.date,
        count: validEntries.length,
      },
    });

    revalidatePath("/app/attendance");
    revalidatePath("/app/teaching");
    revalidatePath("/app");
    return { savedCount: validEntries.length };
  });
