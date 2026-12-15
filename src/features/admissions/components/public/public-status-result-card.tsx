"use client";

import { CheckCircle2, Clock, FileWarning, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import type { PublicStatusLookupResult } from "@/features/admissions/types/admission.types";
import { getApplicationStatusLabel } from "@/features/admissions/utils/admission-helpers";
import { cn } from "@/lib/utils";

interface PublicStatusResultCardProps {
  result: PublicStatusLookupResult;
  reuploadingId: string | null;
  onReupload: (docId: string, file: File) => Promise<void>;
}

const MILESTONE_STEPS = [
  { key: "SUBMITTED", label: "Pendaftaran Terkirim" },
  { key: "VERIFY", label: "Verifikasi Berkas" },
  { key: "VERIFIED", label: "Lolos Verifikasi" },
  { key: "DECISION", label: "Keputusan & Daftar Ulang" },
];

function getActiveStepIndex(status: PublicStatusLookupResult["status"]): number {
  switch (status) {
    case "SUBMITTED":
    case "VERIFYING":
    case "REVISION_NEEDED":
      return 1;
    case "VERIFIED":
      return 2;
    case "ACCEPTED":
    case "WAITLISTED":
    case "RE_REGISTERED":
    case "ENROLLED":
    case "REJECTED":
      return 3;
    default:
      return 0;
  }
}

export function PublicStatusResultCard({
  result,
  reuploadingId,
  onReupload,
}: PublicStatusResultCardProps): React.JSX.Element {
  const stepIndex = getActiveStepIndex(result.status);
  const invalidDocs = result.documents.filter((d) => d.status === "INVALID");

  return (
    <div className="space-y-3 border-t border-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-foreground">{result.fullName}</p>
          <p className="text-[11px] text-muted-foreground">
            {result.periodName} · {result.trackName}
          </p>
        </div>
        <StatusBadge
          label={getApplicationStatusLabel(result.status)}
          variant={result.status === "REVISION_NEEDED" ? "warning" : "info"}
        />
      </div>

      <div className="space-y-2 rounded-xl bg-muted/30 p-3">
        {MILESTONE_STEPS.map((node, idx) => {
          const done = idx <= stepIndex;
          return (
            <div key={node.key} className="flex items-center gap-2.5 text-xs">
              <div
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full",
                  done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}
              >
                {done ? <CheckCircle2 className="size-3" /> : <Clock className="size-3" />}
              </div>
              <span className={done ? "font-medium text-foreground" : "text-muted-foreground"}>
                {node.label}
              </span>
            </div>
          );
        })}
      </div>

      {result.decisionNote && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
          <strong>Catatan Panitia:</strong> {result.decisionNote}
        </div>
      )}

      {invalidDocs.length > 0 && (
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-600">
            <FileWarning className="size-3.5" />
            <span>Unggah Ulang Berkas Bermasalah</span>
          </p>
          {invalidDocs.map((doc) => (
            <label
              key={doc.id}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/5 p-2.5 text-xs"
            >
              <div>
                <p className="font-semibold">{doc.label}</p>
                <Badge variant="danger" className="mt-0.5 text-[10px]">
                  Perlu Perbaikan
                </Badge>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-background px-2.5 py-1.5 font-semibold shadow-2xs">
                <Upload className="size-3.5" />
                <span>{reuploadingId === doc.id ? "Mengunggah..." : "Pilih File"}</span>
              </span>
              <input
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void onReupload(doc.id, file);
                }}
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
