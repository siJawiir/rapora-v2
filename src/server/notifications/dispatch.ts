import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

export function dedupeRecipientUserIds(
  userIds: readonly (string | null | undefined)[],
  excludeUserId?: string
): string[] {
  const unique = new Set<string>();
  for (const id of userIds) {
    if (!id) continue;
    if (excludeUserId && id === excludeUserId) continue;
    unique.add(id);
  }
  return Array.from(unique);
}

export interface NotifyUsersArgs {
  schoolId: string;
  userIds: readonly (string | null | undefined)[];
  excludeUserId?: string;
  type: string;
  title: string;
  body: string;
  link?: string;
  data?: Prisma.InputJsonValue;
}

/**
 * Best-effort in-app notification dispatcher.
 * Never throws so primary transactions (announcements, report publish, etc.) stay resilient.
 */
export async function notifyUsers(args: NotifyUsersArgs): Promise<number> {
  const recipients = dedupeRecipientUserIds(args.userIds, args.excludeUserId);
  if (recipients.length === 0) return 0;

  try {
    const result = await prisma.notification.createMany({
      data: recipients.map((userId) => ({
        schoolId: args.schoolId,
        userId,
        type: args.type,
        title: args.title.slice(0, 140),
        body: args.body.slice(0, 400),
        link: args.link ?? null,
        data: args.data,
        channels: ["IN_APP"],
      })),
    });
    return result.count;
  } catch {
    return 0;
  }
}
