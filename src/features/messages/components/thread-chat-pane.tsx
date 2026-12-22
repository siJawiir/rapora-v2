"use client";

import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Scrollable } from "@/components/ui/scrollable";
import type {
  ThreadMessageItem,
  ThreadSummaryItem,
} from "@/features/messages/types/message.types";
import { cn } from "@/lib/utils";

interface ThreadChatPaneProps {
  currentUserId: string;
  activeThread: ThreadSummaryItem | null;
  activeMessages: ThreadMessageItem[];
  reply: string;
  onReplyChange: (val: string) => void;
  isPending: boolean;
  onSubmitReply: (e: React.SyntheticEvent<HTMLFormElement>) => void;
}

export function ThreadChatPane({
  currentUserId,
  activeThread,
  activeMessages,
  reply,
  onReplyChange,
  isPending,
  onSubmitReply,
}: ThreadChatPaneProps): React.JSX.Element {
  return (
    <Card padding="none" className="flex flex-col overflow-hidden">
      <div className="border-b border-border/70 px-4 py-3.5 sm:px-5">
        <p className="text-sm font-semibold text-foreground">{activeThread?.subject}</p>
        <p className="text-xs text-muted-foreground">
          Peserta: {activeThread?.participantNames.join(", ")}
        </p>
      </div>

      <div className="flex-1 space-y-3 p-4 sm:p-5">
        <Scrollable className="max-h-96 pr-1">
          <div className="space-y-2.5">
            {activeMessages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "rounded-[20px] border px-3.5 py-2.5 text-xs",
                  msg.senderId === currentUserId
                    ? "ml-8 border-primary/30 bg-primary/10"
                    : "mr-8 border-border bg-muted/30"
                )}
              >
                <p className="font-semibold text-foreground">{msg.senderName}</p>
                <p className="mt-0.5 leading-relaxed whitespace-pre-line text-foreground">
                  {msg.body}
                </p>
              </div>
            ))}
          </div>
        </Scrollable>

        <form
          onSubmit={onSubmitReply}
          className="flex items-center gap-2 border-t border-border/70 pt-3"
        >
          <Input
            value={reply}
            onChange={(e) => {
              onReplyChange(e.target.value);
            }}
            placeholder="Tulis balasan pesan..."
            className="h-10 flex-1"
          />
          <Button
            type="submit"
            disabled={isPending || !reply.trim()}
            className="h-10 shrink-0 gap-1.5"
          >
            <Send className="size-4" />
            <span>Kirim</span>
          </Button>
        </form>
      </div>
    </Card>
  );
}
