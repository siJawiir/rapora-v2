"use client";

import { AlertTriangle, CheckCircle2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AiConsistencyReport } from "@/features/admissions/types/admission.types";
import { cn } from "@/lib/utils";

interface ApplicantAiPanelProps {
  report: AiConsistencyReport | null;
  isChecking: boolean;
  onRunCheck: () => void;
}

function getRiskVariant(risk: "LOW" | "MEDIUM" | "HIGH"): "danger" | "warning" | "success" {
  if (risk === "HIGH") return "danger";
  if (risk === "MEDIUM") return "warning";
  return "success";
}

export function ApplicantAiPanel({
  report,
  isChecking,
  onRunCheck,
}: ApplicantAiPanelProps): React.JSX.Element {
  return (
    <div className="space-y-2.5 rounded-xl border border-border bg-muted/30 p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <Sparkles className="size-3.5 text-primary" />
          <span>AI Cek Konsistensi</span>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isChecking}
          onClick={onRunCheck}
          className="h-7 gap-1.5 px-2.5 text-[11px]"
        >
          <Sparkles className="size-3" />
          <span>{isChecking ? "Menganalisis..." : "Jalankan Cek"}</span>
        </Button>
      </div>

      {report ? (
        <div className="space-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant={getRiskVariant(report.overallRisk)}
              className="text-[10px]"
            >
              Risiko: {report.overallRisk}
            </Badge>
            <Badge variant="outline" className="text-[10px]">
              {report.usedAi ? "DeepSeek AI + Aturan" : "Aturan Deterministik"}
            </Badge>
          </div>
          <p className="text-[11px] leading-relaxed text-foreground/90">
            {report.aiSummary ?? report.recommendation}
          </p>
          {report.issues.length > 0 ? (
            <div className="space-y-1">
              {report.issues.map((issue, idx) => (
                <div
                  key={`${issue.title}-${idx}`}
                  className={cn(
                    "flex items-start gap-1.5 rounded-lg px-2 py-1.5 text-[11px]",
                    issue.severity === "HIGH"
                      ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                      : "bg-amber-500/10 text-amber-800 dark:text-amber-300"
                  )}
                >
                  <AlertTriangle className="mt-0.5 size-3 shrink-0" />
                  <span>
                    <strong>{issue.title}:</strong> {issue.detail}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="size-3.5" />
              <span>Tidak ditemukan kejanggalan data atau berkas.</span>
            </p>
          )}
        </div>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          Periksa kesesuaian usia 1 Juli, kelengkapan berkas wajib, dan deteksi duplikasi pendaftar secara otomatis.
        </p>
      )}
    </div>
  );
}
