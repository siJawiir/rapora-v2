"use client";

import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  acknowledgeReportCardAction,
  explainReportCardAiAction,
} from "@/features/portal/actions/portal-report.actions";
import { PortalSubjectPhotos } from "@/features/portal/components/portal-subject-photos";
import type { PortalReportCardItem } from "@/features/portal/types/portal.types";

interface PortalReportCardItemViewProps {
  card: PortalReportCardItem;
  isGuardian: boolean;
}

export function PortalReportCardItemView({
  card,
  isGuardian,
}: PortalReportCardItemViewProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isExplaining, startAi] = useTransition();
  const [comment, setComment] = useState(card.myComment ?? "");
  const [aiResult, setAiResult] = useState<{
    summary: string;
    homeTips: string[];
  } | null>(null);

  function handleExplain(): void {
    startAi(async () => {
      const res = await explainReportCardAiAction({ reportCardId: card.id });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      if (res.data) setAiResult(res.data);
    });
  }

  function handleAcknowledge(e: React.SyntheticEvent<HTMLFormElement>): void {
    e.preventDefault();
    startTransition(async () => {
      const res = await acknowledgeReportCardAction({
        reportCardId: card.id,
        comment,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Tanda terima rapor dan tanggapan berhasil disimpan.");
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-base">
            {card.periodName} ({card.academicYearName})
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            {card.termName} · Versi v{card.version} · S/I/A: {card.sickDays ?? 0}/{card.permitDays ?? 0}/{card.absentDays ?? 0}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {card.verificationCode && (
            <Button size="sm" variant="outline" render={<Link href={`/verify/${card.verificationCode}`} />}>
              <ShieldCheck className="size-3.5 text-emerald-600" />
              <span>Verifikasi QR</span>
            </Button>
          )}
          <Button type="button" size="sm" variant="outline" disabled={isExplaining} onClick={handleExplain}>
            <Sparkles className="size-3.5 text-primary" />
            <span>{isExplaining ? "Menjelaskan..." : "Jelaskan Rapor (AI)"}</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 p-4">
        {aiResult && (
          <div className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-3.5 text-xs">
            <p className="font-semibold text-primary">Penjelasan Ramah Orang Tua (AI)</p>
            <p className="leading-relaxed text-foreground">{aiResult.summary}</p>
            <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
              {aiResult.homeTips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="divide-y divide-border rounded-xl border border-border">
          {card.subjects.map((sub) => (
            <div key={sub.id} className="space-y-1 px-3.5 py-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-foreground">{sub.subjectName}</span>
                <Badge variant="default" className="tabular-nums">
                  {sub.finalScore ?? sub.knowledgeScore ?? "—"}
                  {sub.predicate ? ` (${sub.predicate})` : ""}
                </Badge>
              </div>
              {sub.description && (
                <p className="text-muted-foreground">{sub.description}</p>
              )}
              {sub.photos && sub.photos.length > 0 ? (
                <PortalSubjectPhotos
                  photos={sub.photos}
                  subjectName={sub.subjectName}
                />
              ) : null}
            </div>
          ))}
        </div>

        {card.homeroomNote && (
          <p className="rounded-xl border border-border bg-muted/25 p-3 text-xs leading-relaxed text-foreground">
            <strong>Catatan Wali Kelas:</strong> {card.homeroomNote}
          </p>
        )}

        {isGuardian && (
          <form onSubmit={handleAcknowledge} className="space-y-2 border-t border-border pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground">
                Tanda Terima &amp; Tanggapan Orang Tua
              </span>
              {card.isAcknowledgedByMe && (
                <Badge variant="success" className="gap-1">
                  <CheckCircle2 className="size-3" />
                  <span>Sudah Diterima</span>
                </Badge>
              )}
            </div>
            <Textarea
              value={comment}
              onChange={(e) => { setComment(e.target.value); }}
              placeholder="Tulis tanggapan atau doa/harapan untuk wali kelas (opsional)..."
              rows={2}
              className="text-xs"
            />
            <Button type="submit" size="sm" disabled={isPending}>
              <span>{card.isAcknowledgedByMe ? "Perbarui Tanggapan" : "Konfirmasi Sudah Dibaca"}</span>
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
