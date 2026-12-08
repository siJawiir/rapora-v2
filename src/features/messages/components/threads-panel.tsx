"use client";

import { MessageSquare, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/feedback/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { sendThreadMessageAction } from "@/features/messages/actions/messages.actions";
import { NewThreadDialog } from "@/features/messages/components/new-thread-dialog";
import { ThreadChatPane } from "@/features/messages/components/thread-chat-pane";
import type {
  ThreadMessageItem,
  ThreadStudentOption,
  ThreadSummaryItem,
} from "@/features/messages/types/message.types";
import { cn } from "@/lib/utils";

interface ThreadsPanelProps {
  currentUserId: string;
  threads: ThreadSummaryItem[];
  activeThread: ThreadSummaryItem | null;
  activeMessages: ThreadMessageItem[];
  students: ThreadStudentOption[];
  onSelectThread: (threadId: string) => void;
}

export function ThreadsPanel({
  currentUserId,
  threads,
  activeThread,
  activeMessages,
  students,
  onSelectThread,
}: ThreadsPanelProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [reply, setReply] = useState("");
  const [newOpen, setNewOpen] = useState(false);

  function handleSend(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (!activeThread || !reply.trim()) return;
    startTransition(async () => {
      const res = await sendThreadMessageAction({
        threadId: activeThread.id,
        body: reply,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      setReply("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button type="button" size="sm" onClick={() => { setNewOpen(true); }}>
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
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="overflow-hidden lg:col-span-5">
            <CardContent className="divide-y divide-border p-0">
              {threads.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { onSelectThread(t.id); }}
                  className={cn(
                    "block w-full px-4 py-3 text-left transition-colors hover:bg-muted/40",
                    activeThread?.id === t.id && "bg-primary/8"
                  )}
                >
                  <p className="truncate text-sm font-semibold text-foreground">{t.subject}</p>
                  {t.studentName && (
                    <Badge variant="outline" className="mt-1">{t.studentName}</Badge>
                  )}
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {t.lastMessagePreview ?? "Belum ada balasan"}
                  </p>
                </button>
              ))}
            </CardContent>
          </Card>

          <ThreadChatPane
            currentUserId={currentUserId}
            activeThread={activeThread}
            activeMessages={activeMessages}
            reply={reply}
            onReplyChange={setReply}
            isPending={isPending}
            onSubmitReply={handleSend}
          />
        </div>
      )}

      <NewThreadDialog open={newOpen} onOpenChange={setNewOpen} students={students} onCreated={onSelectThread} />
    </div>
  );
}
