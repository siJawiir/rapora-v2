"use client";

import { Megaphone, MessageSquare } from "lucide-react";
import { parseAsString, useQueryStates } from "nuqs";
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
  const [query, setQuery] = useQueryStates(
    {
      tab: parseAsString,
      threadId: parseAsString,
    },
    { shallow: false }
  );

  function pushQuery(nextTab: string, threadId?: string): void {
    void setQuery({
      tab: nextTab,
      threadId: threadId ?? data.activeThread?.id ?? null,
    });
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(val) => {
        pushQuery(String(val));
      }}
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
          hasExplicitThread={Boolean(query.threadId)}
          onSelectThread={(threadId) => {
            pushQuery("threads", threadId);
          }}
        />
      </TabsContent>
    </Tabs>
  );
}
