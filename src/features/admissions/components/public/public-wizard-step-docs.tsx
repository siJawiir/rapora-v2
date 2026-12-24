"use client";

import { CheckCircle2, FileUp, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { UploadedDocFile } from "@/features/admissions/hooks/use-public-spmb-wizard";
import type { RequiredDocRule } from "@/features/admissions/types/admission.types";
import { formatFileSizeShort } from "@/lib/google-maps-url";
import { cn } from "@/lib/utils";

interface PublicWizardStepDocsProps {
  rules: RequiredDocRule[];
  uploadedDocs: Record<string, UploadedDocFile>;
  uploadingDocType: string | null;
  onUploadFile: (docType: string, file: File) => Promise<void>;
}

export function PublicWizardStepDocs({
  rules,
  uploadedDocs,
  uploadingDocType,
  onUploadFile,
}: PublicWizardStepDocsProps): React.JSX.Element {
  const docMap = new Map(Object.entries(uploadedDocs));
  const requiredRules = rules.filter((r) => r.required);
  const uploadedRequiredCount = requiredRules.filter((r) => docMap.has(r.type)).length;
  const allRequiredDone = uploadedRequiredCount >= requiredRules.length;

  return (
    <Card padding="none" className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-foreground">Unggah Berkas Persyaratan</h2>
          <p className="text-xs text-muted-foreground">
            Foto dari kamera HP otomatis dikompres agar unggahan cepat &amp; ringan (JPG/PNG/PDF).
          </p>
        </div>
        <Badge variant={allRequiredDone ? "success" : "secondary"} className="tabular-nums">
          {uploadedRequiredCount}/{requiredRules.length} wajib
        </Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {rules.map((rule) => {
          const uploaded = docMap.get(rule.type);
          const isUploading = uploadingDocType === rule.type;

          return (
            <label
              key={rule.type}
              className={cn(
                "flex cursor-pointer flex-col justify-between gap-3 rounded-[18px] border p-4 transition-colors",
                uploaded
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : "border-dashed border-border bg-muted/20 hover:border-primary/40 hover:bg-muted/40"
              )}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-bold text-foreground">
                    {rule.label}
                    {rule.required ? <span className="ml-0.5 text-destructive">*</span> : null}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {uploaded
                      ? `${uploaded.filename} · ${formatFileSizeShort(uploaded.size)}`
                      : "Format JPG, PNG, WebP, atau PDF"}
                  </p>
                </div>
                {uploaded ? (
                  <CheckCircle2 className="size-4.5 shrink-0 text-emerald-600" />
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-2">
                <Badge variant={rule.required ? "outline" : "ghost"} className="text-[10px]">
                  {rule.required ? "Wajib" : "Opsional"}
                </Badge>
                <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-2xs">
                  {isUploading ? (
                    <Loader2 className="size-3.5 animate-spin text-primary" />
                  ) : (
                    <FileUp className="size-3.5 text-primary" />
                  )}
                  <span>{uploaded ? "Ganti" : "Pilih / Foto"}</span>
                </span>
              </div>

              <input
                type="file"
                accept="image/*,application/pdf"
                disabled={Boolean(uploadingDocType)}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void onUploadFile(rule.type, file);
                }}
              />
            </label>
          );
        })}
      </div>
    </Card>
  );
}
