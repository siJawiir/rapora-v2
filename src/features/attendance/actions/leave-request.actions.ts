"use server";

import { revalidatePath } from "next/cache";
import {
  createLeaveRequestSchema,
  reviewLeaveRequestSchema,
} from "@/features/attendance/schemas/attendance.schemas";
import {
  expandDateRange,
  formatUtcDateKey,
  parseDateKeyToUtcDate,
} from "@/features/attendance/utils/attendance-helpers";
import type { Prisma } from "@/generated/prisma/client";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  createAnyPermissionAction,
} from "@/server/actions/safe-action";
import {
  canApproveClassLeave,
  canWriteClassAttendance,
  hasPermission,
  PERMISSIONS,
} from "@/server/authz/permissions";
import { cacheTags, revalidateTags } from "@/server/cache/tags";
import { prisma, recordAuditLog } from "@/server/db/prisma";

function getSafeDateRange(dateFrom: string, dateTo: string): string[] {
  try {
    return expandDateRange(dateFrom, dateTo, 30);
  } catch (err) {
    throw new ActionError(
      err instanceof Error ? err.message : "Rentang tanggal izin tidak valid."
    );
  }
}

async function syncApprovedLeaveAttendances(
  tx: Prisma.TransactionClient,
  args: {
    schoolId: string;
    studentId: string;
    enrollmentId: string;
    dateRange: readonly string[];
    attendanceStatus: "SICK" | "PERMIT";
    reason: string;
    recordedById: string;
  }
): Promise<void> {
  if (args.dateRange.length === 0) return;

  const datesUtc = args.dateRange.map((dateKey) => parseDateKeyToUtcDate(dateKey));
  const existingRows = await tx.attendance.findMany({
    where: {
      schoolId: args.schoolId,
      studentId: args.studentId,
      date: { in: datesUtc },
    },
    select: { id: true, date: true },
  });

  const existingDateKeys = new Set(
    existingRows.map((row) => formatUtcDateKey(row.date))
  );

  if (existingRows.length > 0) {
    await tx.attendance.updateMany({
      where: { id: { in: existingRows.map((row) => row.id) } },
      data: {
        enrollmentId: args.enrollmentId,
        status: args.attendanceStatus,
        note: args.reason,
        source: "LEAVE_REQUEST",
        recordedById: args.recordedById,
      },
    });
  }

  const missingDates = args.dateRange
    .filter((dateKey) => !existingDateKeys.has(dateKey))
    .map((dateKey) => parseDateKeyToUtcDate(dateKey));

  if (missingDates.length > 0) {
    await tx.attendance.createMany({
      data: missingDates.map((dateUtc) => ({
        schoolId: args.schoolId,
        studentId: args.studentId,
        enrollmentId: args.enrollmentId,
        date: dateUtc,
        status: args.attendanceStatus,
        note: args.reason,
        source: "LEAVE_REQUEST" as const,
        recordedById: args.recordedById,
      })),
      skipDuplicates: true,
    });
  }
}

export const createLeaveRequestAction = createAnyPermissionAction([
  PERMISSIONS.LEAVE_REQUEST_CREATE,
  PERMISSIONS.ATTENDANCE_WRITE_OWN,
  PERMISSIONS.ATTENDANCE_MANAGE,
])
  .inputSchema(createLeaveRequestSchema)
  .action(async ({ parsedInput, ctx }) => {
    const dateRange = getSafeDateRange(parsedInput.dateFrom, parsedInput.dateTo);
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        schoolId: ctx.schoolId,
        classGroupId: parsedInput.classGroupId,
        studentId: parsedInput.studentId,
        status: "ACTIVE",
      },
      include: { student: { select: { id: true, fullName: true } } },
    });
    if (!enrollment) {
      throw new ActionError("Siswa tidak terdaftar aktif di rombel ini.");
    }

    const canWriteClass =
      canWriteClassAttendance(ctx, parsedInput.classGroupId) ||
      hasPermission(ctx, PERMISSIONS.LEAVE_REQUEST_CREATE);
    if (!canWriteClass) {
      throw new ActionError("Anda tidak memiliki izin mencatat izin siswa ini.");
    }

    const shouldApprove =
      parsedInput.autoApprove &&
      canApproveClassLeave(ctx, parsedInput.classGroupId);

    const createdId = await prisma.$transaction(async (tx) => {
      const leave = await tx.leaveRequest.create({
        data: {
          schoolId: ctx.schoolId,
          studentId: enrollment.studentId,
          requestedById: ctx.userId,
          type: parsedInput.type,
          dateFrom: parseDateKeyToUtcDate(parsedInput.dateFrom),
          dateTo: parseDateKeyToUtcDate(parsedInput.dateTo),
          reason: parsedInput.reason,
          status: shouldApprove ? "APPROVED" : "PENDING",
          reviewedById: shouldApprove ? ctx.userId : null,
          reviewedAt: shouldApprove ? new Date() : null,
        },
      });

      if (shouldApprove) {
        await syncApprovedLeaveAttendances(tx, {
          schoolId: ctx.schoolId,
          studentId: enrollment.studentId,
          enrollmentId: enrollment.id,
          dateRange,
          attendanceStatus: parsedInput.type === "SICK" ? "SICK" : "PERMIT",
          reason: parsedInput.reason,
          recordedById: ctx.userId,
        });
      }
      return leave.id;
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "leave_request.create",
      entityType: "LeaveRequest",
      entityId: createdId,
      after: {
        studentName: enrollment.student.fullName,
        type: parsedInput.type,
        dateFrom: parsedInput.dateFrom,
        dateTo: parsedInput.dateTo,
        autoApproved: shouldApprove,
      },
    });

    revalidateTags([cacheTags.dashboard(ctx.schoolId)]);
    revalidatePath("/app/attendance");
    revalidatePath("/app/teaching");
    return { id: createdId, approved: shouldApprove };
  });

export const reviewLeaveRequestAction = createAnyPermissionAction([
  PERMISSIONS.LEAVE_REQUEST_APPROVE,
  PERMISSIONS.ATTENDANCE_MANAGE,
])
  .inputSchema(reviewLeaveRequestSchema)
  .action(async ({ parsedInput, ctx }) => {
    const leave = await prisma.leaveRequest.findFirst({
      where: {
        id: parsedInput.leaveRequestId,
        schoolId: ctx.schoolId,
        status: "PENDING",
      },
      include: { student: { select: { id: true, fullName: true } } },
    });
    if (!leave) {
      throw new ActionError("Pengajuan izin tidak ditemukan atau sudah diproses.");
    }

    const enrollment = await prisma.enrollment.findFirst({
      where: {
        schoolId: ctx.schoolId,
        studentId: leave.studentId,
        status: "ACTIVE",
      },
      orderBy: { createdAt: "desc" },
      select: { id: true, classGroupId: true },
    });
    if (!enrollment) {
      throw new ActionError("Penempatan rombel aktif siswa tidak ditemukan.");
    }
    if (!canApproveClassLeave(ctx, enrollment.classGroupId)) {
      throw new ActionError(
        "Anda hanya dapat memproses izin untuk rombel perwalian Anda."
      );
    }

    const dateRange =
      parsedInput.decision === "APPROVED"
        ? getSafeDateRange(
            formatUtcDateKey(leave.dateFrom),
            formatUtcDateKey(leave.dateTo)
          )
        : [];

    await prisma.$transaction(async (tx) => {
      await tx.leaveRequest.update({
        where: { id: leave.id },
        data: {
          status: parsedInput.decision,
          reviewedById: ctx.userId,
          reviewedAt: new Date(),
          reviewNote: emptyToNull(parsedInput.reviewNote),
        },
      });

      if (parsedInput.decision === "APPROVED") {
        await syncApprovedLeaveAttendances(tx, {
          schoolId: ctx.schoolId,
          studentId: leave.studentId,
          enrollmentId: enrollment.id,
          dateRange,
          attendanceStatus: leave.type === "SICK" ? "SICK" : "PERMIT",
          reason: leave.reason,
          recordedById: ctx.userId,
        });
      }
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "leave_request.review",
      entityType: "LeaveRequest",
      entityId: leave.id,
      after: {
        studentName: leave.student.fullName,
        decision: parsedInput.decision,
      },
    });

    revalidateTags([cacheTags.dashboard(ctx.schoolId)]);
    revalidatePath("/app/attendance");
    revalidatePath("/app/teaching");
    return { id: leave.id, decision: parsedInput.decision };
  });
