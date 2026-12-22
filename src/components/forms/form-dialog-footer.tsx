"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FormDialogFooterProps {
  onCancel: () => void;
  cancelLabel?: string;
  submitLabel?: string;
  isSubmitting?: boolean;
  disabled?: boolean;
  className?: string;
}

export function FormDialogFooter({
  onCancel,
  cancelLabel = "Batal",
  submitLabel = "Simpan",
  isSubmitting = false,
  disabled = false,
  className,
}: FormDialogFooterProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "mt-2 flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-end",
        className
      )}
    >
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        disabled={isSubmitting}
        className="w-full sm:w-auto"
      >
        {cancelLabel}
      </Button>
      <Button
        type="submit"
        disabled={isSubmitting || disabled}
        className="w-full sm:w-auto"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            <span>Menyimpan...</span>
          </>
        ) : (
          <span>{submitLabel}</span>
        )}
      </Button>
    </div>
  );
}
