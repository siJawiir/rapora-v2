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
import { cacheTags, revalidateTags } from "@/server/cache/tags";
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
      select: { id: true, studentId: true, status: true, note: true, source: true },
    });
    const existingByStudent = new Map(
      existingRows.map((row) => [row.studentId, row])
    );

    await prisma.$transaction(async (tx) => {
      const toCreate: {
        schoolId: string;
        studentId: string;
        enrollmentId: string;
        date: Date;
        status: (typeof validEntries)[number]["status"];
        note: string | null;
        source: "MANUAL";
        recordedById: string;
      }[] = [];

      const updates: {
        id: string;
        enrollmentId: string;
        status: (typeof validEntries)[number]["status"];
        note: string | null;
        source: "MANUAL" | "LEAVE_REQUEST";
      }[] = [];

      for (const entry of validEntries) {
        const normalizedNote = emptyToNull(entry.note);
        const prev = existingByStudent.get(entry.studentId);
        if (!prev) {
          toCreate.push({
            schoolId: ctx.schoolId,
            studentId: entry.studentId,
            enrollmentId: entry.enrollmentId,
            date: dateUtc,
            status: entry.status,
            note: normalizedNote,
            source: "MANUAL",
            recordedById: ctx.userId,
          });
          continue;
        }

        if (prev.status === entry.status && prev.note === normalizedNote) {
          continue;
        }

        const keepLeaveSource =
          prev.source === "LEAVE_REQUEST" && prev.status === entry.status;
        updates.push({
          id: prev.id,
          enrollmentId: entry.enrollmentId,
          status: entry.status,
          note: normalizedNote,
          source: keepLeaveSource ? "LEAVE_REQUEST" : "MANUAL",
        });
      }

      if (toCreate.length > 0) {
        await tx.attendance.createMany({
          data: toCreate,
          skipDuplicates: true,
        });
      }

      await Promise.all(
        updates.map((row) =>
          tx.attendance.update({
            where: { id: row.id },
            data: {
              enrollmentId: row.enrollmentId,
              status: row.status,
              note: row.note,
              source: row.source,
              recordedById: ctx.userId,
            },
          })
        )
      );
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

    revalidateTags([cacheTags.dashboard(ctx.schoolId)]);
    revalidatePath("/app/attendance");
    revalidatePath("/app/teaching");
    return { savedCount: validEntries.length };
  });
