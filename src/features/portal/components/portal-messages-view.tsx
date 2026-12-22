"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { FormInput } from "@/components/forms/form-input";
import { FormTextarea } from "@/components/forms/form-textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  sendPortalMessageAction,
  startGuardianThreadAction,
} from "@/features/portal/actions/portal-activity.actions";
import type { PortalThreadItem } from "@/features/portal/types/portal.types";
import { useAppAction } from "@/hooks/use-app-action";
import { cn } from "@/lib/utils";

interface PortalMessagesViewProps {
  currentUserId: string;
  studentId: string;
  homeroomStaffName: string | null;
  threads: PortalThreadItem[];
}

const newThreadSchema = z.object({
  subject: z.string().trim().min(3, "Subjek minimal 3 karakter.").max(140),
  body: z.string().trim().min(3, "Isi pesan minimal 3 karakter.").max(2000),
});

type NewThreadValues = z.infer<typeof newThreadSchema>;

export function PortalMessagesView({
  currentUserId,
  studentId,
  homeroomStaffName,
  threads,
}: PortalMessagesViewProps): React.JSX.Element {
  const [replyByThread, setReplyByThread] = useState<Partial<Record<string, string>>>({});
  const [lastReplyThreadId, setLastReplyThreadId] = useState<string | null>(null);

  const methods = useForm<NewThreadValues>({
    resolver: zodResolver(newThreadSchema),
    defaultValues: { subject: "", body: "" },
  });

  const startMutation = useAppAction({
    action: startGuardianThreadAction,
    refreshRouter: true,
    successMessage: "Pesan dikirim ke wali kelas.",
    onSuccess: () => {
      methods.reset({ subject: "", body: "" });
    },
  });

  const replyMutation = useAppAction({
    action: sendPortalMessageAction,
    refreshRouter: true,
    onSuccess: () => {
      if (lastReplyThreadId) {
        setReplyByThread((prev) => ({ ...prev, [lastReplyThreadId]: "" }));
      }
    },
  });

  function handleReply(threadId: string): void {
    const text = replyByThread[threadId]?.trim() ?? "";
    if (!text) return;
    setLastReplyThreadId(threadId);
    replyMutation.mutate({ threadId, body: text });
  }

  return (
    <div className="space-y-4">
      <Card padding="none" className="overflow-hidden">
        <div className="border-b border-border/70 px-4 py-3.5 sm:px-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <MessageCircle className="size-4 text-primary" />
            <span>
              Kirim Pesan Baru ke {homeroomStaffName ? `Wali Kelas (${homeroomStaffName})` : "Sekolah"}
            </span>
          </h3>
        </div>
        <FormProvider {...methods}>
          <form
            onSubmit={(e) =>
              void methods.handleSubmit((values) => {
                startMutation.mutate({
                  studentId,
                  subject: values.subject,
                  body: values.body,
                });
              })(e)
            }
            className="space-y-3 p-4 sm:p-5"
          >
            <FormInput<NewThreadValues>
              name="subject"
              placeholder="Subjek pesan, mis. Konsultasi belajar di rumah..."
            />
            <FormTextarea<NewThreadValues>
              name="body"
              placeholder="Tulis pesan untuk wali kelas..."
              rows={2}
            />
            <Button type="submit" size="sm" disabled={startMutation.isPending}>
              <Send className="size-3.5" />
              <span>Kirim Pesan</span>
            </Button>
          </form>
        </FormProvider>
      </Card>

      {threads.map((t) => (
        <Card key={t.id} padding="none" className="overflow-hidden">
          <div className="border-b border-border/70 px-4 py-3 sm:px-5">
            <h4 className="text-sm font-semibold text-foreground">{t.subject}</h4>
          </div>
          <div className="space-y-3 p-4 sm:p-5">
            <div className="space-y-2">
              {t.messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "rounded-[20px] border px-3.5 py-2.5 text-xs",
                    m.senderId === currentUserId
                      ? "ml-6 border-primary/30 bg-primary/10"
                      : "mr-6 border-border bg-muted/30"
                  )}
                >
                  <p className="font-semibold text-foreground">{m.senderName}</p>
                  <p className="mt-0.5 leading-relaxed whitespace-pre-line text-foreground">
                    {m.body}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 border-t border-border/70 pt-3">
              <Input
                value={replyByThread[t.id] ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setReplyByThread((prev) => ({ ...prev, [t.id]: val }));
                }}
                placeholder="Balas percakapan..."
                className="h-10 flex-1 text-xs"
              />
              <Button
                type="button"
                disabled={replyMutation.isPending || !(replyByThread[t.id]?.trim())}
                onClick={() => {
                  handleReply(t.id);
                }}
                className="h-10 shrink-0 gap-1.5"
              >
                <Send className="size-3.5" />
                <span>Kirim</span>
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
