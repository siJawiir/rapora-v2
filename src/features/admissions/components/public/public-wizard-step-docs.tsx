"use client";

import { CheckCircle2, FileUp, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { UploadedDocFile } from "@/features/admissions/hooks/use-public-spmb-wizard";
import type { RequiredDocRule } from "@/features/admissions/types/admission.types";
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

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <div>
        <h3 className="text-sm font-bold text-foreground">Unggah Berkas Persyaratan</h3>
        <p className="text-xs text-muted-foreground">
          Gunakan foto yang jelas dari kamera HP atau berkas PDF (maks. 5 MB per berkas).
        </p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {rules.map((rule) => {
          const uploaded = docMap.get(rule.type);
          const isUploading = uploadingDocType === rule.type;

          return (
            <label
              key={rule.type}
              className={cn(
                "flex cursor-pointer flex-col justify-between gap-3 rounded-xl border p-3.5 transition-colors",
                uploaded
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : "border-dashed border-border bg-muted/20 hover:bg-muted/40"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-foreground">
                    {rule.label}
                    {rule.required ? <span className="ml-0.5 text-rose-500">*</span> : null}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {uploaded ? uploaded.filename : "Format JPG, PNG, WebP, atau PDF"}
                  </p>
                </div>
                {uploaded && <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />}
              </div>

              <div className="flex items-center justify-between">
                <Badge variant={rule.required ? "secondary" : "outline"} className="text-[10px]">
                  {rule.required ? "Wajib" : "Opsional"}
                </Badge>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold shadow-2xs">
                  {isUploading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <FileUp className="size-3.5 text-primary" />
                  )}
                  <span>{uploaded ? "Ganti Berkas" : "Pilih / Foto"}</span>
                </span>
              </div>

              <input
                type="file"
                accept="image/*,application/pdf"
                disabled={Boolean(uploadingDocType)}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void onUploadFile(rule.type, file);
                }}
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}
