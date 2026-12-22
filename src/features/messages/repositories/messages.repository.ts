import type {
  AnnouncementItem,
  AnnouncementTarget,
  MessagesWorkspaceData,
  ThreadMessageItem,
  ThreadSummaryItem,
} from "@/features/messages/types/message.types";
import { prisma } from "@/server/db/prisma";

function extractAudience(audience: unknown): {
  target: AnnouncementTarget;
  classGroupId: string | null;
  classGroupName: string | null;
} {
  if (typeof audience === "object" && audience !== null) {
    const obj = audience as Record<string, unknown>;
    const rawTarget = obj.target;
    const target: AnnouncementTarget =
      rawTarget === "STAFF" || rawTarget === "GUARDIANS" || rawTarget === "CLASS_GROUP"
        ? rawTarget
        : "ALL";
    return {
      target,
      classGroupId: typeof obj.classGroupId === "string" ? obj.classGroupId : null,
      classGroupName: typeof obj.classGroupName === "string" ? obj.classGroupName : null,
    };
  }
  return { target: "ALL", classGroupId: null, classGroupName: null };
}

export async function getStaffMessagesData(args: {
  schoolId: string;
  userId: string;
  canManageAnnouncements: boolean;
  selectedThreadId?: string | null;
}): Promise<MessagesWorkspaceData> {
  const [rawAnnouncements, rawThreads, rawStudents, rawClasses] = await Promise.all([
    prisma.announcement.findMany({
      where: { schoolId: args.schoolId },
      include: {
        createdBy: { select: { name: true } },
        _count: { select: { reads: true } },
        reads: { where: { userId: args.userId }, select: { userId: true } },
      },
      orderBy: [{ isPinned: "desc" }, { publishAt: "desc" }],
      take: 40,
    }),
    prisma.messageThread.findMany({
      where: {
        schoolId: args.schoolId,
        ...(args.canManageAnnouncements
          ? {}
          : { participants: { some: { userId: args.userId } } }),
      },
      include: {
        student: { select: { id: true, fullName: true } },
        participants: { include: { user: { select: { id: true, name: true } } } },
        messages: { orderBy: { createdAt: "desc" }, take: 1, select: { body: true } },
      },
      orderBy: { lastMessageAt: "desc" },
      take: 40,
    }),
    prisma.student.findMany({
      where: { schoolId: args.schoolId, deletedAt: null, status: "ACTIVE" },
      select: { id: true, fullName: true, nis: true },
      orderBy: { fullName: "asc" },
      take: 200,
    }),
    prisma.classGroup.findMany({
      where: { schoolId: args.schoolId, academicYear: { status: "ACTIVE" } },
      include: { gradeLevel: { select: { name: true } } },
      orderBy: { name: "asc" },
    }),
  ]);

  const announcements: AnnouncementItem[] = rawAnnouncements.map((a) => {
    const audience = extractAudience(a.audience);
    return {
      id: a.id,
      title: a.title,
      body: a.body,
      target: audience.target,
      classGroupId: audience.classGroupId,
      classGroupName: audience.classGroupName,
      isPinned: a.isPinned,
      publishAt: a.publishAt.toISOString(),
      createdByName: a.createdBy.name,
      readCount: a._count.reads,
      isReadByMe: a.reads.length > 0,
    };
  });

  const threads: ThreadSummaryItem[] = rawThreads.map((t) => ({
    id: t.id,
    subject: t.subject,
    studentId: t.student?.id ?? null,
    studentName: t.student?.fullName ?? null,
    participantNames: t.participants.map((p) => p.user.name),
    lastMessagePreview: t.messages.at(0)?.body ?? null,
    lastMessageAt: t.lastMessageAt.toISOString(),
  }));

  const activeThread =
    (args.selectedThreadId
      ? threads.find((t) => t.id === args.selectedThreadId)
      : undefined) ??
    threads.at(0) ??
    null;

  const activeMessages: ThreadMessageItem[] = activeThread
    ? (
        await prisma.message.findMany({
          where: { threadId: activeThread.id },
          include: { sender: { select: { id: true, name: true } } },
          orderBy: { createdAt: "asc" },
          take: 80,
        })
      ).map((m) => ({
        id: m.id,
        senderId: m.sender.id,
        senderName: m.sender.name,
        body: m.body,
        createdAt: m.createdAt.toISOString(),
      }))
    : [];

  return {
    announcements,
    threads,
    activeThread,
    activeMessages,
    students: rawStudents,
    classes: rawClasses.map((c) => ({
      id: c.id,
      name: c.name,
      gradeLevelName: c.gradeLevel.name,
    })),
  };
}
