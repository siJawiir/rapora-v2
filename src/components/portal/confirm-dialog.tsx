"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import { BaseDialog } from "@/components/ui/base-dialog";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Hapus",
  cancelLabel = "Batal",
  isLoading = false,
  onConfirm,
}: ConfirmDialogProps): React.JSX.Element {
  return (
    <BaseDialog
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      scrollable={false}
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <AlertTriangle className="size-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-border/70 pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={() => { onOpenChange(false); }}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isLoading}
            onClick={() => void onConfirm()}
          >
            {isLoading && <Loader2 className="size-4 animate-spin" />}
            <span>{confirmLabel}</span>
          </Button>
        </div>
      </div>
    </BaseDialog>
  );
}
