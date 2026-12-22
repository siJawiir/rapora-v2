"use client";

import { ChevronRight, MessageSquare, Plus } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { MasterDetailShell } from "@/components/shared/master-detail-shell";
import { RailListItem } from "@/components/shared/rail-list-item";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { sendThreadMessageAction } from "@/features/messages/actions/messages.actions";
import { NewThreadDialog } from "@/features/messages/components/new-thread-dialog";
import { ThreadChatPane } from "@/features/messages/components/thread-chat-pane";
import type {
  ThreadMessageItem,
  ThreadSummaryItem,
} from "@/features/messages/types/message.types";
import { useAppAction } from "@/hooks/use-app-action";

interface ThreadsPanelProps {
  currentUserId: string;
  threads: ThreadSummaryItem[];
  activeThread: ThreadSummaryItem | null;
  activeMessages: ThreadMessageItem[];
  hasExplicitThread: boolean;
  onSelectThread: (threadId: string) => void;
}

export function ThreadsPanel({
  currentUserId,
  threads,
  activeThread,
  activeMessages,
  hasExplicitThread,
  onSelectThread,
}: ThreadsPanelProps): React.JSX.Element {
  const [reply, setReply] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(hasExplicitThread);

  const sendMutation = useAppAction({
    action: sendThreadMessageAction,
    refreshRouter: true,
    onSuccess: () => {
      setReply("");
    },
  });

  function handleSend(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (!activeThread || !reply.trim()) return;
    sendMutation.mutate({ threadId: activeThread.id, body: reply.trim() });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          type="button"
          size="sm"
          onClick={() => {
            setNewOpen(true);
          }}
        >
          <Plus className="size-3.5" />
          <span>Percakapan Baru</span>
        </Button>
      </div>

      {threads.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="size-6" />}
          title="Belum ada percakapan"
          description="Mulai percakapan dengan orang tua atau wali kelas terkait perkembangan belajar siswa."
        />
      ) : (
        <MasterDetailShell
          mobileShowDetail={mobileShowDetail}
          mobileBackLabel="Semua Percakapan"
          onMobileBack={() => {
            setMobileShowDetail(false);
          }}
          sidebar={threads.map((t) => (
            <RailListItem
              key={t.id}
              title={t.subject}
              subtitle={t.lastMessagePreview ?? "Belum ada balasan"}
              active={activeThread?.id === t.id}
              badge={<ChevronRight className="size-4 text-muted-foreground lg:hidden" />}
              meta={
                t.studentName ? (
                  <Badge variant="outline" className="text-[10px]">
                    {t.studentName}
                  </Badge>
                ) : (
                  <span className="text-[11px] text-muted-foreground">Umum</span>
                )
              }
              onClick={() => {
                setMobileShowDetail(true);
                onSelectThread(t.id);
              }}
            />
          ))}
          detail={
            <ThreadChatPane
              currentUserId={currentUserId}
              activeThread={activeThread}
              activeMessages={activeMessages}
              reply={reply}
              onReplyChange={setReply}
              isPending={sendMutation.isPending}
              onSubmitReply={handleSend}
            />
          }
        />
      )}

      <NewThreadDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        onCreated={(id) => {
          setMobileShowDetail(true);
          onSelectThread(id);
        }}
      />
    </div>
  );
}
