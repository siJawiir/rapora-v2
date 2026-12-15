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
          onClick={() => {
            onSelectDoc(doc.id);
          }}
          className={cn(
            "flex cursor-pointer items-center justify-between gap-2 rounded-lg border p-2 transition-colors",
            doc.id === selectedDocId
              ? "border-primary/40 bg-primary/5"
              : "border-border bg-background hover:bg-muted/40"
          )}
        >
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">{doc.label}</p>
            <Badge
              variant={doc.status === "VALID" ? "success" : "secondary"}
              className="mt-0.5 text-[10px]"
            >
              {doc.status}
            </Badge>
          </div>
          {canVerify && (
            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                size="sm"
                variant={doc.status === "VALID" ? "default" : "outline"}
                disabled={isPending}
                onClick={(e) => {
                  e.stopPropagation();
                  onDecideDoc(doc.id, "VALID");
                }}
                className="h-7 px-2 text-[11px]"
              >
                Valid
              </Button>
              <Button
                type="button"
                size="sm"
                variant={doc.status === "INVALID" ? "destructive" : "outline"}
                disabled={isPending}
                onClick={(e) => {
                  e.stopPropagation();
                  onDecideDoc(doc.id, "INVALID");
                }}
                className="h-7 px-2 text-[11px]"
              >
                Revisi
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
