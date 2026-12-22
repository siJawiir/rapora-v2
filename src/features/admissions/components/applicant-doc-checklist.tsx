"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ApplicantDocumentItem } from "@/features/admissions/types/admission.types";
import { cn } from "@/lib/utils";

interface ApplicantDocChecklistProps {
  documents: ApplicantDocumentItem[];
  selectedDocId: string;
  canVerify: boolean;
  isPending: boolean;
  onSelectDoc: (docId: string) => void;
  onDecideDoc: (docId: string, status: "VALID" | "INVALID") => void;
}

export function ApplicantDocChecklist({
  documents,
  selectedDocId,
  canVerify,
  isPending,
  onSelectDoc,
  onDecideDoc,
}: ApplicantDocChecklistProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold text-foreground">
        Checklist Berkas ({documents.length})
      </p>
      {documents.map((doc) => (
        <div
          key={doc.id}
          className={cn(
            "flex items-center justify-between gap-2 rounded-[18px] border p-2 transition-colors",
            doc.id === selectedDocId
              ? "border-primary/40 bg-primary/5"
              : "border-border bg-background hover:bg-muted/40"
          )}
        >
          <button
            type="button"
            onClick={() => {
              onSelectDoc(doc.id);
            }}
            aria-pressed={doc.id === selectedDocId}
            className="min-w-0 flex-1 cursor-pointer rounded-xl text-left outline-none focus-visible:ring-3 focus-visible:ring-primary/20"
          >
            <p className="truncate text-xs font-medium text-foreground">{doc.label}</p>
            <Badge
              variant={doc.status === "VALID" ? "success" : "secondary"}
              className="mt-0.5 text-[10px]"
            >
              {doc.status}
            </Badge>
          </button>
          {canVerify ? (
            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                size="xs"
                variant={doc.status === "VALID" ? "default" : "outline"}
                disabled={isPending}
                onClick={() => {
                  onDecideDoc(doc.id, "VALID");
                }}
              >
                Valid
              </Button>
              <Button
                type="button"
                size="xs"
                variant={doc.status === "INVALID" ? "destructive" : "outline"}
                disabled={isPending}
                onClick={() => {
                  onDecideDoc(doc.id, "INVALID");
                }}
              >
                Revisi
              </Button>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}
