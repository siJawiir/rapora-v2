"use client";

import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Scrollable } from "@/components/ui/scrollable";
import { Textarea } from "@/components/ui/textarea";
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
    <Card className="flex flex-col overflow-hidden lg:col-span-7">
      <CardHeader className="border-b border-border p-4">
        <p className="text-sm font-semibold text-foreground">{activeThread?.subject}</p>
        <p className="text-xs text-muted-foreground">
          Peserta: {activeThread?.participantNames.join(", ")}
        </p>
      </CardHeader>
      <CardContent className="flex-1 space-y-3 p-4">
        <Scrollable className="max-h-80 pr-1">
          <div className="space-y-2.5">
            {activeMessages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs",
                  msg.senderId === currentUserId
                    ? "ml-8 border-primary/30 bg-primary/10"
                    : "mr-8 border-border bg-muted/30"
                )}
              >
                <p className="font-semibold text-foreground">{msg.senderName}</p>
                <p className="mt-0.5 whitespace-pre-line text-foreground">{msg.body}</p>
              </div>
            ))}
          </div>
        </Scrollable>

        <form onSubmit={onSubmitReply} className="space-y-2 border-t border-border pt-3">
          <Textarea
            value={reply}
            onChange={(e) => { onReplyChange(e.target.value); }}
            placeholder="Tulis balasan pesan..."
            rows={2}
          />
          <Button type="submit" size="sm" disabled={isPending || !reply.trim()}>
            <Send className="size-3.5" />
            <span>Kirim Balasan</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
