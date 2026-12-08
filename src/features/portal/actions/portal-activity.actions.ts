"use server";

import { revalidatePath } from "next/cache";
import {
  sendPortalMessageSchema,
  startGuardianThreadSchema,
  submitPortalLeaveSchema,
  toggleHabitLogSchema,
} from "@/features/portal/schemas/portal.schemas";
import { parseDateKeyUtc } from "@/features/portal/utils/habit-helpers";
import { ActionError, authedActionClient } from "@/server/actions/safe-action";
import { canAccessStudent } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const toggleHabitLogAction = authedActionClient
  .inputSchema(toggleHabitLogSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!canAccessStudent(ctx, parsedInput.studentId)) {
      throw new ActionError("Anda tidak berhak mengubah jurnal kebiasaan siswa ini.");
    }
    const dateUtc = parseDateKeyUtc(parsedInput.date);

    await prisma.habitLog.upsert({
      where: {
        studentId_date_habit: {
          studentId: parsedInput.studentId,
          date: dateUtc,
          habit: parsedInput.habit,
        },
      },
      create: {
        schoolId: ctx.schoolId,
        studentId: parsedInput.studentId,
        date: dateUtc,
        habit: parsedInput.habit,
        done: parsedInput.done,
        loggedById: ctx.userId,
      },
      update: {
        done: parsedInput.done,
        loggedById: ctx.userId,
      },
    });

    revalidatePath("/portal");
    revalidatePath("/portal/habits");
    return { done: parsedInput.done };
  });

export const submitPortalLeaveAction = authedActionClient
  .inputSchema(submitPortalLeaveSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!canAccessStudent(ctx, parsedInput.studentId)) {
      throw new ActionError("Anda tidak berhak mengajukan izin untuk siswa ini.");
    }
    const fromUtc = parseDateKeyUtc(parsedInput.dateFrom);
    const toUtc = parseDateKeyUtc(parsedInput.dateTo);
    if (toUtc.getTime() < fromUtc.getTime()) {
      throw new ActionError("Tanggal selesai tidak boleh lebih awal dari tanggal mulai.");
    }
    const days = Math.round((toUtc.getTime() - fromUtc.getTime()) / 86_400_000) + 1;
    if (days > 14) {
      throw new ActionError("Pengajuan izin online maksimal 14 hari.");
    }

    const created = await prisma.leaveRequest.create({
      data: {
        schoolId: ctx.schoolId,
        studentId: parsedInput.studentId,
        requestedById: ctx.userId,
        type: parsedInput.type,
        dateFrom: fromUtc,
        dateTo: toUtc,
        reason: parsedInput.reason,
        status: "PENDING",
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "leave_request.portal_submit",
      entityType: "LeaveRequest",
      entityId: created.id,
      after: { type: created.type, dateFrom: parsedInput.dateFrom },
    });

    revalidatePath("/portal/attendance");
    revalidatePath("/app/attendance");
    revalidatePath("/app");
    return { id: created.id };
  });

export const startGuardianThreadAction = authedActionClient
  .inputSchema(startGuardianThreadSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!canAccessStudent(ctx, parsedInput.studentId)) {
      throw new ActionError("Anda tidak berhak memulai pesan untuk siswa ini.");
    }
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        schoolId: ctx.schoolId,
        studentId: parsedInput.studentId,
        status: "ACTIVE",
      },
      include: {
        classGroup: {
          include: { homeroomStaff: { select: { userId: true } } },
        },
      },
      take: 1,
    });
    const participantIds = new Set<string>([ctx.userId]);
    const homeroomUserId = enrollment?.classGroup.homeroomStaff?.userId;
    if (homeroomUserId) participantIds.add(homeroomUserId);

    const thread = await prisma.messageThread.create({
      data: {
        schoolId: ctx.schoolId,
        studentId: parsedInput.studentId,
        subject: parsedInput.subject,
        createdById: ctx.userId,
        participants: {
          create: Array.from(participantIds).map((userId) => ({ userId })),
        },
        messages: {
          create: { senderId: ctx.userId, body: parsedInput.body },
        },
      },
    });

    revalidatePath("/portal/messages");
    revalidatePath("/app/messages");
    return { id: thread.id };
  });

export const sendPortalMessageAction = authedActionClient
  .inputSchema(sendPortalMessageSchema)
  .action(async ({ parsedInput, ctx }) => {
    const thread = await prisma.messageThread.findFirst({
      where: {
        id: parsedInput.threadId,
        schoolId: ctx.schoolId,
        participants: { some: { userId: ctx.userId } },
      },
      select: { id: true },
    });
    if (!thread) throw new ActionError("Percakapan tidak ditemukan.");

    await prisma.$transaction(async (tx) => {
      await tx.message.create({
        data: {
          threadId: thread.id,
          senderId: ctx.userId,
          body: parsedInput.body,
        },
      });
      await tx.messageThread.update({
        where: { id: thread.id },
        data: { lastMessageAt: new Date() },
      });
    });

    revalidatePath("/portal/messages");
    revalidatePath("/app/messages");
    return { id: thread.id };
  });
