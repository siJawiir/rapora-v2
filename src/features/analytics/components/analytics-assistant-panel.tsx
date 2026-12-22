"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, Send, Sparkles } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { FormInput } from "@/components/forms/form-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Scrollable } from "@/components/ui/scrollable";
import { askAnalyticsAssistantAction } from "@/features/analytics/actions/analytics.actions";
import {
  analyticsAssistantFormSchema,
  type AnalyticsAssistantFormValues,
} from "@/features/analytics/schemas/analytics.schemas";
import type { AnalyticsAssistantReply } from "@/features/analytics/types/analytics.types";
import { useAppAction } from "@/hooks/use-app-action";

interface AnalyticsAssistantPanelProps {
  selectedClassId: string;
}

interface AssistantTurn {
  id: string;
  question: string;
  reply: AnalyticsAssistantReply;
}

const SUGGESTED_QUESTIONS = [
  "Bagaimana tren kehadiran dan siswa yang butuh perhatian saat ini?",
  "TP atau indikator mana yang paling perlu penguatan di semester ini?",
  "Bagaimana progres pengisian dan penerbitan rapor per rombel?",
  "Berikan 3 rekomendasi prioritas kepala sekolah minggu ini.",
];

export function AnalyticsAssistantPanel({
  selectedClassId,
}: AnalyticsAssistantPanelProps): React.JSX.Element {
  const [turns, setTurns] = useState<AssistantTurn[]>([]);
  const [lastQuestion, setLastQuestion] = useState("");

  const methods = useForm<AnalyticsAssistantFormValues>({
    resolver: zodResolver(analyticsAssistantFormSchema),
    defaultValues: { question: "" },
  });

  const askMutation = useAppAction({
    action: askAnalyticsAssistantAction,
    errorFallback: "Gagal memproses pertanyaan analitik.",
    onSuccess: (reply) => {
      if (!reply) return;
      setTurns((prev) => [
        ...prev,
        { id: `turn-${prev.length + 1}`, question: lastQuestion, reply },
      ]);
      methods.reset({ question: "" });
    },
  });

  function submitQuestion(questionText: string): void {
    setLastQuestion(questionText);
    askMutation.mutate({
      question: questionText,
      classGroupId: selectedClassId !== "ALL" ? selectedClassId : undefined,
    });
  }

  return (
    <Card padding="none" className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Bot className="size-4 text-primary" />
            <span>Asisten Analitik AI (Co-Pilot)</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Menjawab pertanyaan berdasarkan metrik agregat sekolah tanpa mengirim PII siswa.
          </p>
        </div>
        <Badge variant="outline" className="gap-1 text-[10px]">
          <Sparkles className="size-3 text-primary" />
          <span>Agregasi Aman</span>
        </Badge>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={askMutation.isPending}
            onClick={() => {
              submitQuestion(q);
            }}
            className="cursor-pointer rounded-full border border-border bg-muted/30 px-3 py-1 text-left text-[11px] font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      <Scrollable className="max-h-96 space-y-3 pr-1">
        {turns.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-border bg-muted/15 p-6 text-center text-xs text-muted-foreground">
            Pilih salah satu pertanyaan cepat di atas atau ketik pertanyaan Anda di bawah.
          </div>
        ) : (
          <div className="space-y-3">
            {turns.map((turn) => (
              <div
                key={turn.id}
                className="space-y-2 rounded-[20px] border border-border bg-muted/20 p-3.5 text-xs"
              >
                <p className="font-semibold text-primary">Anda: {turn.question}</p>
                <p className="leading-relaxed text-foreground">{turn.reply.answer}</p>
                {turn.reply.highlights.length > 0 ? (
                  <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                    {turn.reply.highlights.map((h, idx) => (
                      <li key={`${h}-${idx}`}>{h}</li>
                    ))}
                  </ul>
                ) : null}
                {turn.reply.nextActions.length > 0 ? (
                  <div className="rounded-xl bg-background p-2.5">
                    <p className="mb-1 text-[11px] font-semibold text-foreground">Rekomendasi:</p>
                    <ul className="list-disc space-y-0.5 pl-4 text-[11px] text-muted-foreground">
                      {turn.reply.nextActions.map((act, idx) => (
                        <li key={`${act}-${idx}`}>{act}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </Scrollable>

      <FormProvider {...methods}>
        <form
          onSubmit={(e) =>
            void methods.handleSubmit((vals) => {
              submitQuestion(vals.question);
            })(e)
          }
          className="flex items-start gap-2"
        >
          <FormInput<AnalyticsAssistantFormValues>
            name="question"
            placeholder="Tanyakan ringkasan kehadiran, capaian mapel, atau EWS..."
            containerClassName="flex-1"
          />
          <Button
            type="submit"
            disabled={askMutation.isPending}
            className="h-10 shrink-0 gap-1.5"
          >
            <Send className="size-4" />
            <span>{askMutation.isPending ? "..." : "Tanya"}</span>
          </Button>
        </form>
      </FormProvider>
    </Card>
  );
}
