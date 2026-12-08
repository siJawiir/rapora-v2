"use server";

import { revalidatePath } from "next/cache";
import {
  createAnnouncementSchema,
  createMessageThreadSchema,
  deleteAnnouncementSchema,
  markAnnouncementReadSchema,
  sendThreadMessageSchema,
} from "@/features/messages/schemas/message.schemas";
import { emptyToNull } from "@/lib/utils";
import {
  ActionError,
  authedActionClient,
  createAnyPermissionAction,
  createPermissionAction,
} from "@/server/actions/safe-action";
import { hasPermission, PERMISSIONS } from "@/server/authz/permissions";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export const createAnnouncementAction = createPermissionAction(
  PERMISSIONS.ANNOUNCEMENT_MANAGE
)
  .inputSchema(createAnnouncementSchema)
  .action(async ({ parsedInput, ctx }) => {
    const created = await prisma.announcement.create({
      data: {
        schoolId: ctx.schoolId,
        title: parsedInput.title,
        body: parsedInput.body,
        audience: { target: parsedInput.target },
        isPinned: parsedInput.isPinned,
        createdById: ctx.userId,
      },
    });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "announcement.create",
      entityType: "Announcement",
      entityId: created.id,
      after: { title: created.title, target: parsedInput.target },
    });

    revalidatePath("/app/messages");
    revalidatePath("/app");
    revalidatePath("/portal");
    return { id: created.id };
  });

export const deleteAnnouncementAction = createPermissionAction(
  PERMISSIONS.ANNOUNCEMENT_MANAGE
)
  .inputSchema(deleteAnnouncementSchema)
  .action(async ({ parsedInput, ctx }) => {
    const existing = await prisma.announcement.findFirst({
      where: { id: parsedInput.id, schoolId: ctx.schoolId },
      select: { id: true, title: true },
    });
    if (!existing) throw new ActionError("Pengumuman tidak ditemukan.");

    await prisma.announcement.delete({ where: { id: existing.id } });

    await recordAuditLog({
      schoolId: ctx.schoolId,
      actorId: ctx.userId,
      action: "announcement.delete",
      entityType: "Announcement",
      entityId: existing.id,
      before: { title: existing.title },
    });

    revalidatePath("/app/messages");
    revalidatePath("/app");
    revalidatePath("/portal");
    return { id: existing.id };
  });

export const markAnnouncementReadAction = authedActionClient
  .inputSchema(markAnnouncementReadSchema)
  .action(async ({ parsedInput, ctx }) => {
    const ann = await prisma.announcement.findFirst({
      where: { id: parsedInput.id, schoolId: ctx.schoolId },
      select: { id: true },
    });
    if (!ann) throw new ActionError("Pengumuman tidak ditemukan.");

    await prisma.announcementRead.upsert({
      where: {
        announcementId_userId: { announcementId: ann.id, userId: ctx.userId },
      },
      create: { announcementId: ann.id, userId: ctx.userId },
      update: {},
    });

    revalidatePath("/app/messages");
    revalidatePath("/portal");
    return { id: ann.id };
  });

export const createMessageThreadAction = createAnyPermissionAction([
  PERMISSIONS.MESSAGE_USE,
  PERMISSIONS.ANNOUNCEMENT_MANAGE,
])
  .inputSchema(createMessageThreadSchema)
  .action(async ({ parsedInput, ctx }) => {
    const studentId = emptyToNull(parsedInput.studentId);
    const participantIds = new Set<string>([ctx.userId]);

    if (studentId) {
      const student = await prisma.student.findFirst({
        where: { id: studentId, schoolId: ctx.schoolId },
        include: {
          guardians: { include: { guardian: { select: { userId: true } } } },
          enrollments: {
            where: { status: "ACTIVE" },
            include: { classGroup: { include: { homeroomStaff: { select: { userId: true } } } } },
            take: 1,
          },
        },
      });
      if (!student) throw new ActionError("Siswa tidak ditemukan.");
      for (const sg of student.guardians) {
        if (sg.guardian.userId) participantIds.add(sg.guardian.userId);
      }
      const homeroomUserId = student.enrollments.at(0)?.classGroup.homeroomStaff?.userId;
      if (homeroomUserId) participantIds.add(homeroomUserId);
    }

    const threadId = await prisma.$transaction(async (tx) => {
      const thread = await tx.messageThread.create({
        data: {
          schoolId: ctx.schoolId,
          subject: parsedInput.subject,
          studentId,
          createdById: ctx.userId,
          participants: {
            create: Array.from(participantIds).map((userId) => ({ userId })),
          },
          messages: {
            create: { senderId: ctx.userId, body: parsedInput.body },
          },
        },
      });
      return thread.id;
    });

    revalidatePath("/app/messages");
    revalidatePath("/portal/messages");
    return { id: threadId };
  });

export const sendThreadMessageAction = createAnyPermissionAction([
  PERMISSIONS.MESSAGE_USE,
  PERMISSIONS.ANNOUNCEMENT_MANAGE,
])
  .inputSchema(sendThreadMessageSchema)
  .action(async ({ parsedInput, ctx }) => {
    const thread = await prisma.messageThread.findFirst({
      where: { id: parsedInput.threadId, schoolId: ctx.schoolId },
      include: { participants: { select: { userId: true } } },
    });
    if (!thread) throw new ActionError("Percakapan tidak ditemukan.");

    const isParticipant = thread.participants.some((p) => p.userId === ctx.userId);
    if (!isParticipant && !hasPermission(ctx, PERMISSIONS.ANNOUNCEMENT_MANAGE)) {
      throw new ActionError("Anda bukan peserta percakapan ini.");
    }

    await prisma.$transaction(async (tx) => {
      if (!isParticipant) {
        await tx.threadParticipant.create({
          data: { threadId: thread.id, userId: ctx.userId },
        });
      }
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

    revalidatePath("/app/messages");
    revalidatePath("/portal/messages");
    return { id: thread.id };
  });
