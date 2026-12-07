"use client";

import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StudentBiodataEditFooterProps {
  isSaving: boolean;
  onCancel: () => void;
  onSave: () => void;
}

export function StudentBiodataEditFooter({
  isSaving,
  onCancel,
  onSave,
}: StudentBiodataEditFooterProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-end gap-2 border-t border-border bg-muted/30 px-4 py-2.5">
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="h-8 gap-1.5 rounded-lg text-xs"
        disabled={isSaving}
        onClick={onCancel}
      >
        <X className="size-3.5" />
        <span>Batal</span>
      </Button>
      <Button
        type="button"
        size="sm"
        className="h-8 gap-1.5 rounded-lg text-xs"
        disabled={isSaving}
        onClick={onSave}
      >
        {isSaving ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Check className="size-3.5" />
        )}
        <span>{isSaving ? "Menyimpan..." : "Simpan"}</span>
      </Button>
    </div>
  );
}
