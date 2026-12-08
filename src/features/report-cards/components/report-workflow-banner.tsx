"use client";

import { CheckCheck, Globe, RefreshCw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ReportWorkflowBannerProps {
  submittedSubjectsCount: number;
  totalSubjectsCount: number;
  compiledCount: number;
  totalStudentsCount: number;
  uncompiledStudentCount: number;
  missingNotesCount: number;
  inReviewCount: number;
  submittedCount: number;
  approvedCount: number;
  publishedCount: number;
  canCompile: boolean;
  canApprove: boolean;
  canPublish: boolean;
  isCompiling: boolean;
  isTransitioning: boolean;
  showSubjects: boolean;
  onToggleSubjects: () => void;
  onCompileClass: () => void;
  onSubmitToPrincipal: () => void;
  onApproveAll: () => void;
  onPublishAll: () => void;
}

function getStep3Hint(submittedCount: number, approvedCount: number): string {
  if (submittedCount > 0) return `${submittedCount} menunggu kepsek`;
  if (approvedCount > 0) return `${approvedCount} siap terbit`;
  return "Rapor orang tua";
}

export function ReportWorkflowBanner({
  submittedSubjectsCount,
  totalSubjectsCount,
  compiledCount,
  totalStudentsCount,
  uncompiledStudentCount,
  missingNotesCount,
  inReviewCount,
  submittedCount,
  approvedCount,
  publishedCount,
  canCompile,
  canApprove,
  canPublish,
  isCompiling,
  isTransitioning,
  showSubjects,
  onToggleSubjects,
  onCompileClass,
  onSubmitToPrincipal,
  onApproveAll,
  onPublishAll,
}: ReportWorkflowBannerProps): React.JSX.Element {
  const needsCompile = canCompile && (compiledCount === 0 || uncompiledStudentCount > 0);
  const canRefreshCompiled = canCompile && compiledCount > 0 && uncompiledStudentCount === 0;
  const noteHint =
    compiledCount > 0 && missingNotesCount > 0
      ? `${missingNotesCount} belum diberi catatan`
      : "Siap diajukan";

  const step3Hint = getStep3Hint(submittedCount, approvedCount);

  return (
    <Card className="space-y-3 p-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <button
          type="button"
          onClick={onToggleSubjects}
          className={cn(
            "rounded-lg border p-2.5 text-left transition-colors",
            showSubjects ? "border-primary/40 bg-primary/5" : "border-border bg-muted/20 hover:bg-muted/40"
          )}
        >
          <p className="text-[11px] font-semibold text-muted-foreground">1. Nilai Guru Mapel</p>
          <p className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">
            {submittedSubjectsCount}/{totalSubjectsCount} mapel selesai
          </p>
          <p className="text-[11px] text-primary">
            {showSubjects ? "Sembunyikan daftar mapel" : "Lihat status per mapel"}
          </p>
        </button>

        <div className="rounded-lg border border-border bg-muted/20 p-2.5">
          <p className="text-[11px] font-semibold text-muted-foreground">2. Tarik &amp; Catatan Wali</p>
          <p className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">
            {compiledCount}/{totalStudentsCount} siswa ditarik
          </p>
          <p className="text-[11px] text-muted-foreground">{noteHint}</p>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-2.5">
          <p className="text-[11px] font-semibold text-muted-foreground">3. Pengesahan &amp; Terbit</p>
          <p className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">
            {publishedCount}/{totalStudentsCount} terbit
          </p>
          <p className="text-[11px] text-muted-foreground">{step3Hint}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border/70 pt-3">
        {needsCompile ? (
          <Button type="button" size="sm" disabled={isCompiling} onClick={onCompileClass} className="h-10 sm:h-9">
            <RefreshCw className={isCompiling ? "size-3.5 animate-spin" : "size-3.5"} />
            <span>{isCompiling ? "Menarik Nilai..." : "Tarik Nilai ke Rapor"}</span>
          </Button>
        ) : null}

        {canRefreshCompiled ? (
          <Button type="button" size="sm" variant="outline" disabled={isCompiling} onClick={onCompileClass} className="h-10 sm:h-9">
            <RefreshCw className={isCompiling ? "size-3.5 animate-spin" : "size-3.5"} />
            <span>{isCompiling ? "Memperbarui..." : "Perbarui Nilai"}</span>
          </Button>
        ) : null}

        {canCompile && inReviewCount > 0 ? (
          <Button type="button" size="sm" variant={needsCompile ? "outline" : "default"} disabled={isTransitioning} onClick={onSubmitToPrincipal} className="h-10 sm:h-9">
            <Send className="size-3.5" />
            <span>Ajukan ke Kepsek ({inReviewCount})</span>
          </Button>
        ) : null}

        {canApprove && submittedCount > 0 ? (
          <Button type="button" size="sm" variant="outline" disabled={isTransitioning} onClick={onApproveAll} className="h-10 sm:h-9">
            <CheckCheck className="size-3.5 text-emerald-600" />
            <span>Setujui Rapor ({submittedCount})</span>
          </Button>
        ) : null}

        {canPublish && approvedCount > 0 ? (
          <Button type="button" size="sm" disabled={isTransitioning} onClick={onPublishAll} className="h-10 sm:h-9">
            <Globe className="size-3.5" />
            <span>Terbitkan ke Orang Tua ({approvedCount})</span>
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
