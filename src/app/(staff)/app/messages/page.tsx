import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { MessagesWorkspace } from "@/features/messages/components/messages-workspace";
import { getStaffMessagesData } from "@/features/messages/repositories/messages.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { hasPermission, PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; threadId?: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.ANNOUNCEMENT_MANAGE,
    PERMISSIONS.MESSAGE_USE,
  ]);
  const query = await searchParams;
  const canManageAnnouncements = hasPermission(
    ctx,
    PERMISSIONS.ANNOUNCEMENT_MANAGE
  );

  const activeTab = query.tab === "threads" ? "threads" : "announcements";

  const data = await getStaffMessagesData({
    schoolId: ctx.schoolId,
    userId: ctx.userId,
    canManageAnnouncements,
    activeTab,
    selectedThreadId: query.threadId,
  });

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Pengumuman & Komunikasi"
        description="Siaran pengumuman bertarget serta percakapan dua arah antara guru dan wali murid."
        badge={
          <Badge variant="default">
            {data.announcements.length} Pengumuman
          </Badge>
        }
      />

      <MessagesWorkspace
        currentUserId={ctx.userId}
        canManageAnnouncements={canManageAnnouncements}
        activeTab={activeTab}
        data={data}
      />
    </div>
  );
}
