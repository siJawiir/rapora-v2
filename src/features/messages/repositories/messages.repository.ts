import type {
  AnnouncementItem,
  AnnouncementTarget,
  MessagesWorkspaceData,
  ThreadMessageItem,
  ThreadSummaryItem,
} from "@/features/messages/types/message.types";
import { prisma } from "@/server/db/prisma";

function extractAudienceTarget(audience: unknown): AnnouncementTarget {
  if (typeof audience === "object" && audience !== null && "target" in audience) {
    const raw = (audience as Record<string, unknown>).target;
    if (raw === "STAFF" || raw === "GUARDIANS") return raw;
  }
  return "ALL";
}

export async function getStaffMessagesData(args: {
  schoolId: string;
  userId: string;
  canManageAnnouncements: boolean;
  selectedThreadId?: string | null;
}): Promise<MessagesWorkspaceData> {
  const [rawAnnouncements, rawThreads, rawStudents] = await Promise.all([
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
  ]);

  const announcements: AnnouncementItem[] = rawAnnouncements.map((a) => ({
    id: a.id,
    title: a.title,
    body: a.body,
    target: extractAudienceTarget(a.audience),
    isPinned: a.isPinned,
    publishAt: a.publishAt.toISOString(),
    createdByName: a.createdBy.name,
    readCount: a._count.reads,
    isReadByMe: a.reads.length > 0,
  }));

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
  };
}
