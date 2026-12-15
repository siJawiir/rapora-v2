"use client";

import { ExternalLink, FileText, ZoomIn, ZoomOut } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Scrollable } from "@/components/ui/scrollable";
import type { ApplicantDocumentItem } from "@/features/admissions/types/admission.types";
import { cn } from "@/lib/utils";

interface ApplicantDocInspectorProps {
  documents: ApplicantDocumentItem[];
  selectedDocId: string;
  onSelectDoc: (id: string) => void;
}

export function ApplicantDocInspector({
  documents,
  selectedDocId,
  onSelectDoc,
}: ApplicantDocInspectorProps): React.JSX.Element {
  const [zoomed, setZoomed] = useState(false);
  const activeDoc = documents.find((d) => d.id === selectedDocId) ?? documents.at(0) ?? null;

  if (!activeDoc) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center text-xs text-muted-foreground">
        Pendaftar belum mengunggah berkas.
      </div>
    );
  }

  const fileUrl = `/api/files/${activeDoc.fileId}`;
  const isImage = activeDoc.mime.startsWith("image/");

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-muted/20">
      <div className="flex items-center justify-between gap-2 border-b border-border/80 bg-background px-3 py-2">
        <Scrollable orientation="horizontal" className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            {documents.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => {
                  onSelectDoc(doc.id);
                  setZoomed(false);
                }}
                className={cn(
                  "shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors",
                  doc.id === activeDoc.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/60 text-muted-foreground hover:text-foreground"
                )}
              >
                {doc.label}
              </button>
            ))}
          </div>
        </Scrollable>

        <div className="flex shrink-0 items-center gap-1">
          {isImage && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setZoomed((z) => !z);
              }}
              className="h-7 w-7 p-0"
              aria-label="Zoom dokumen"
            >
              {zoomed ? <ZoomOut className="size-3.5" /> : <ZoomIn className="size-3.5" />}
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            render={<a href={fileUrl} target="_blank" rel="noreferrer" />}
            aria-label="Buka di tab baru"
          >
            <ExternalLink className="size-3.5" />
          </Button>
        </div>
      </div>

      <Scrollable className="h-72 bg-slate-950/5 lg:h-[420px]">
        {isImage ? (
          <div className="flex min-h-full items-center justify-center p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fileUrl}
              alt={activeDoc.label}
              className={cn(
                "rounded-lg border border-border/60 object-contain shadow-xs transition-transform",
                zoomed ? "max-w-none scale-125" : "max-h-96 w-auto max-w-full"
              )}
            />
          </div>
        ) : (
          <div className="flex h-full min-h-64 flex-col">
            <iframe
              src={fileUrl}
              title={activeDoc.label}
              className="h-full min-h-72 w-full flex-1 border-0"
            />
            <div className="flex items-center justify-between border-t border-border bg-background px-3 py-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 truncate">
                <FileText className="size-3.5 shrink-0" />
                <span className="truncate">{activeDoc.filename}</span>
              </span>
              <a
                href={fileUrl}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 font-semibold text-primary hover:underline"
              >
                Unduh / Buka
              </a>
            </div>
          </div>
        )}
      </Scrollable>
    </div>
  );
}
