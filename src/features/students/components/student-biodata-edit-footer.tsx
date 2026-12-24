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
        disabled={isSaving}
        onClick={onCancel}
      >
        <X />
        <span>Batal</span>
      </Button>
      <Button
        type="button"
        size="sm"
        disabled={isSaving}
        onClick={onSave}
      >
        {isSaving ? (
          <Loader2 className="animate-spin" />
        ) : (
          <Check />
        )}
        <span>{isSaving ? "Menyimpan..." : "Simpan"}</span>
      </Button>
    </div>
  );
}
