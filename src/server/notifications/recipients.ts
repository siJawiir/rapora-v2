import "server-only";
import { prisma } from "@/server/db/prisma";
import { dedupeRecipientUserIds } from "@/server/notifications/dispatch";

/**
 * Resolves unique linked user IDs for a set of students and all their
 * notification-enabled guardians inside a single batched query.
 */
export async function resolveStudentAndGuardianRecipients(
  schoolId: string,
  studentIds: readonly string[]
): Promise<string[]> {
  if (studentIds.length === 0) return [];

  const students = await prisma.student.findMany({
    where: {
      schoolId,
      id: { in: [...studentIds] },
      deletedAt: null,
    },
    select: {
      userId: true,
      guardians: {
        where: { receivesNotification: true },
        select: {
          guardian: {
            select: { userId: true },
          },
        },
      },
    },
  });

  const userIds: (string | null | undefined)[] = [];
  for (const student of students) {
    userIds.push(student.userId);
    for (const link of student.guardians) {
      userIds.push(link.guardian.userId);
    }
  }

  return dedupeRecipientUserIds(userIds);
}
