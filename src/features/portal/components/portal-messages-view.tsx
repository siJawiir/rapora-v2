"use client";

import { MessageCircle, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  sendPortalMessageAction,
  startGuardianThreadAction,
} from "@/features/portal/actions/portal-activity.actions";
import type { PortalThreadItem } from "@/features/portal/types/portal.types";
import { cn } from "@/lib/utils";

interface PortalMessagesViewProps {
  currentUserId: string;
  studentId: string;
  homeroomStaffName: string | null;
  threads: PortalThreadItem[];
}

export function PortalMessagesView({
  currentUserId,
  studentId,
  homeroomStaffName,
  threads,
}: PortalMessagesViewProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [replyByThread, setReplyByThread] = useState<Partial<Record<string, string>>>({});

  function handleStartThread(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    startTransition(async () => {
      const res = await startGuardianThreadAction({ studentId, subject, body });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Pesan dikirim ke wali kelas.");
      setSubject("");
      setBody("");
      router.refresh();
    });
  }

  function handleReply(threadId: string): void {
    const text = replyByThread[threadId]?.trim() ?? "";
    if (!text) return;
    startTransition(async () => {
      const res = await sendPortalMessageAction({ threadId, body: text });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      setReplyByThread((prev) => ({ ...prev, [threadId]: "" }));
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageCircle className="size-4 text-primary" />
            <span>
              Kirim Pesan Baru ke {homeroomStaffName ? `Wali Kelas (${homeroomStaffName})` : "Sekolah"}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleStartThread} className="space-y-3">
            <Input
              value={subject}
              onChange={(e) => { setSubject(e.target.value); }}
              placeholder="Subjek pesan, mis. Konsultasi belajar di rumah..."
              required
            />
            <Textarea
              value={body}
              onChange={(e) => { setBody(e.target.value); }}
              placeholder="Tulis pesan untuk wali kelas..."
              rows={2}
              required
            />
            <Button type="submit" size="sm" disabled={isPending}>
              <Send className="size-3.5" />
              <span>Kirim Pesan</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      {threads.map((t) => (
        <Card key={t.id}>
          <CardHeader className="border-b border-border p-4">
            <CardTitle className="text-sm">{t.subject}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-4">
            <div className="space-y-2">
              {t.messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs",
                    m.senderId === currentUserId
                      ? "ml-6 border-primary/30 bg-primary/10"
                      : "mr-6 border-border bg-muted/30"
                  )}
                >
                  <p className="font-semibold text-foreground">{m.senderName}</p>
                  <p className="mt-0.5 whitespace-pre-line text-foreground">{m.body}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={replyByThread[t.id] ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setReplyByThread((prev) => ({ ...prev, [t.id]: val }));
                }}
                placeholder="Balas percakapan..."
                className="text-xs"
              />
              <Button
                type="button"
                size="sm"
                disabled={isPending}
                onClick={() => { handleReply(t.id); }}
              >
                <Send className="size-3.5" />
                <span>Kirim</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
