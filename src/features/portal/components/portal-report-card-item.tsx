"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import { FormTextarea } from "@/components/forms/form-textarea";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  acknowledgeReportCardAction,
  explainReportCardAiAction,
} from "@/features/portal/actions/portal-report.actions";
import { PortalSubjectPhotos } from "@/features/portal/components/portal-subject-photos";
import type { PortalReportCardItem } from "@/features/portal/types/portal.types";
import { useAppAction } from "@/hooks/use-app-action";
import { queryKeys } from "@/lib/query-keys";

interface PortalReportCardItemViewProps {
  card: PortalReportCardItem;
  isGuardian: boolean;
}

const ackSchema = z.object({
  comment: z.string().trim().max(500),
});

type AckFormValues = z.infer<typeof ackSchema>;

export function PortalReportCardItemView({
  card,
  isGuardian,
}: PortalReportCardItemViewProps): React.JSX.Element {
  const methods = useForm<AckFormValues>({
    resolver: zodResolver(ackSchema),
    defaultValues: { comment: card.myComment ?? "" },
  });

  const aiQuery = useQuery({
    queryKey: queryKeys.portal.reportExplain(card.id),
    enabled: false,
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const res = await explainReportCardAiAction({ reportCardId: card.id });
      if (res.serverError || !res.data) {
        throw new Error(res.serverError ?? "Gagal membuat penjelasan AI.");
      }
      return res.data;
    },
  });

  const ackMutation = useAppAction({
    action: acknowledgeReportCardAction,
    refreshRouter: true,
    successMessage: "Tanda terima rapor dan tanggapan berhasil disimpan.",
  });

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex flex-col gap-2.5 border-b border-border/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            {card.periodName} ({card.academicYearName})
          </h3>
          <p className="text-xs text-muted-foreground tabular-nums">
            {card.termName} · Versi v{card.version} · S/I/A: {card.sickDays ?? 0}/
            {card.permitDays ?? 0}/{card.absentDays ?? 0}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {card.verificationCode ? (
            <Button size="sm" variant="outline" render={<Link href={`/verify/${card.verificationCode}`} />}>
              <ShieldCheck className="size-3.5 text-emerald-600" />
              <span>Verifikasi QR</span>
            </Button>
          ) : null}
          <Button type="button" size="sm" variant="outline" disabled={aiQuery.isFetching} onClick={() => { void aiQuery.refetch(); }}>
            <Sparkles className="size-3.5 text-primary" />
            <span>{aiQuery.isFetching ? "Menjelaskan..." : "Jelaskan Rapor (AI)"}</span>
          </Button>
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {aiQuery.data ? (
          <div className="space-y-2 rounded-[20px] border border-primary/30 bg-primary/5 p-3.5 text-xs">
            <p className="font-semibold text-primary">Penjelasan Ramah Orang Tua (AI)</p>
            <p className="leading-relaxed text-foreground">{aiQuery.data.summary}</p>
            <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
              {aiQuery.data.homeTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {aiQuery.isError ? (
          <p className="rounded-[20px] border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-xs text-destructive">
            {aiQuery.error instanceof Error
              ? aiQuery.error.message
              : "Gagal memuat penjelasan AI."}
          </p>
        ) : null}

        <div className="divide-y divide-border/70 rounded-[20px] border border-border">
          {card.subjects.map((sub) => (
            <div key={sub.id} className="space-y-1 px-4 py-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-foreground">{sub.subjectName}</span>
                <Badge variant="default" className="tabular-nums">
                  {sub.finalScore ?? sub.knowledgeScore ?? "—"}
                  {sub.predicate ? ` (${sub.predicate})` : ""}
                </Badge>
              </div>
              {sub.description ? (
                <p className="text-muted-foreground">{sub.description}</p>
              ) : null}
              {sub.photos && sub.photos.length > 0 ? (
                <PortalSubjectPhotos photos={sub.photos} subjectName={sub.subjectName} />
              ) : null}
            </div>
          ))}
        </div>

        {card.homeroomNote ? (
          <p className="rounded-[20px] border border-border bg-muted/25 p-3.5 text-xs leading-relaxed text-foreground">
            <strong>Catatan Wali Kelas:</strong> {card.homeroomNote}
          </p>
        ) : null}

        {isGuardian ? (
          <FormProvider {...methods}>
            <form
              onSubmit={(e) =>
                void methods.handleSubmit((values) => {
                  ackMutation.mutate({ reportCardId: card.id, comment: values.comment });
                })(e)
              }
              className="space-y-2.5 border-t border-border/70 pt-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  Tanda Terima &amp; Tanggapan Orang Tua
                </span>
                {card.isAcknowledgedByMe ? (
                  <Badge variant="success" className="gap-1">
                    <CheckCircle2 className="size-3" />
                    <span>Sudah Diterima</span>
                  </Badge>
                ) : null}
              </div>
              <FormTextarea<AckFormValues>
                name="comment"
                placeholder="Tulis tanggapan atau doa/harapan untuk wali kelas (opsional)..."
                rows={2}
              />
              <Button type="submit" size="sm" disabled={ackMutation.isPending}>
                <span>
                  {card.isAcknowledgedByMe ? "Perbarui Tanggapan" : "Konfirmasi Sudah Dibaca"}
                </span>
              </Button>
            </form>
          </FormProvider>
        ) : null}
      </div>
    </Card>
  );
}
