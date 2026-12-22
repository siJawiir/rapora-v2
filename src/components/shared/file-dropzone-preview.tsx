"use client";

import { FileUp, X } from "lucide-react";
import { formatFileSizeLabel } from "@/components/forms/form-utils";
import { Button } from "@/components/ui/button";
import { ProgressMeter } from "@/components/ui/progress-meter";
import { cn } from "@/lib/utils";

interface FileDropzonePreviewProps {
  file: File;
  isDragging: boolean;
  disabled: boolean;
  isUploading: boolean;
  progress?: number;
  onClear?: () => void;
}

export function FileDropzonePreview({
  file,
  isDragging,
  disabled,
  isUploading,
  progress,
  onClear,
}: FileDropzonePreviewProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "space-y-2 rounded-3xl border px-4 py-3 transition-colors",
        isDragging
          ? "border-primary bg-primary/10 ring-3 ring-primary/20"
          : "border-border bg-muted/30 hover:border-primary/50 hover:bg-primary/5"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <FileUp className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-foreground">
              {file.name}
            </p>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {formatFileSizeLabel(file.size)}
            </p>
          </div>
        </div>
        {onClear ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={disabled || isUploading}
            aria-label="Hapus file terpilih"
            onClick={onClear}
          >
            <X className="size-4" />
          </Button>
        ) : null}
      </div>
      {isUploading && progress !== undefined ? (
        <ProgressMeter value={progress} size="xs" valueLabel={`${progress}%`} />
      ) : null}
    </div>
  );
}
