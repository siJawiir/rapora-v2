"use client";

import { Megaphone, MessageSquare } from "lucide-react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnnouncementsPanel } from "@/features/messages/components/announcements-panel";
import { ThreadsPanel } from "@/features/messages/components/threads-panel";
import type { MessagesWorkspaceData } from "@/features/messages/types/message.types";

interface MessagesWorkspaceProps {
  currentUserId: string;
  canManageAnnouncements: boolean;
  activeTab: "announcements" | "threads";
  data: MessagesWorkspaceData;
}

export function MessagesWorkspace({
  currentUserId,
  canManageAnnouncements,
  activeTab,
  data,
}: MessagesWorkspaceProps): React.JSX.Element {
  const router = useRouter();

  function pushQuery(nextTab: string, threadId?: string): void {
    const params = new URLSearchParams();
    params.set("tab", nextTab);
    const tId = threadId ?? data.activeThread?.id;
    if (tId) params.set("threadId", tId);
    router.push(`/app/messages?${params.toString()}`);
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(val) => { pushQuery(String(val)); }}
      className="space-y-4"
    >
      <TabsList>
        <TabsTrigger value="announcements" className="gap-1.5">
          <Megaphone className="size-4" />
          <span>Pengumuman ({data.announcements.length})</span>
        </TabsTrigger>
        <TabsTrigger value="threads" className="gap-1.5">
          <MessageSquare className="size-4" />
          <span>Pesan Guru–Wali ({data.threads.length})</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="announcements">
        <AnnouncementsPanel
          announcements={data.announcements}
          classes={data.classes}
          canManage={canManageAnnouncements}
        />
      </TabsContent>

      <TabsContent value="threads">
        <ThreadsPanel
          currentUserId={currentUserId}
          threads={data.threads}
          activeThread={data.activeThread}
          activeMessages={data.activeMessages}
          students={data.students}
          onSelectThread={(threadId) => { pushQuery("threads", threadId); }}
        />
      </TabsContent>
    </Tabs>
  );
}
