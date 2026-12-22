"use client";

import { FileUp, Upload, X } from "lucide-react";
import { type DragEvent, useRef, useState } from "react";
import { formatFileSizeLabel } from "@/components/forms/form-utils";
import { Button } from "@/components/ui/button";
import { ProgressMeter } from "@/components/ui/progress-meter";
import { cn } from "@/lib/utils";

interface FileDropzoneProps {
  file?: File | null;
  accept?: string;
  maxLabel?: string;
  disabled?: boolean;
  compact?: boolean;
  progress?: number;
  isUploading?: boolean;
  onSelectFile: (file: File | undefined) => void;
  onClearFile?: () => void;
  className?: string;
}

function getDropzoneTone(isDragging: boolean): string {
  if (isDragging) {
    return "border-primary bg-primary/10 ring-3 ring-primary/20";
  }
  return "border-border bg-muted/30 hover:border-primary/50 hover:bg-primary/5";
}

export function FileDropzone({
  file = null,
  accept,
  maxLabel = "Maks. 5 MB",
  disabled = false,
  compact = false,
  progress,
  isUploading = false,
  onSelectFile,
  onClearFile,
  className,
}: FileDropzoneProps): React.JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const openPicker = (): void => {
    if (!disabled) inputRef.current?.click();
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      e.dataTransfer.dropEffect = "copy";
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    const related = e.relatedTarget;
    if (!(related instanceof Node) || !e.currentTarget.contains(related)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    const dropped =
      e.dataTransfer.files.length > 0 ? e.dataTransfer.files[0] : undefined;
    if (dropped) onSelectFile(dropped);
  };

  let body: React.JSX.Element;
  if (file) {
    body = (
      <div
        className={cn(
          "space-y-2 rounded-3xl border px-4 py-3 transition-colors",
          getDropzoneTone(isDragging)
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
          {onClearFile ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled || isUploading}
              aria-label="Hapus file terpilih"
              onClick={() => {
                if (inputRef.current) inputRef.current.value = "";
                onClearFile();
              }}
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
  } else if (compact) {
    body = (
      <button
        type="button"
        disabled={disabled}
        onClick={openPicker}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-3 rounded-full border border-dashed px-4 py-2 text-left transition-colors disabled:opacity-60",
          getDropzoneTone(isDragging)
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Upload className="size-4 shrink-0 text-primary" />
          <span className="min-w-0">
            <span className="block truncate text-xs font-semibold text-foreground">
              {isDragging ? "Lepaskan file di sini" : "Pilih atau seret file"}
            </span>
            <span className="block truncate text-[10px] text-muted-foreground">
              {maxLabel}
            </span>
          </span>
        </span>
        <span className="shrink-0 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-semibold text-foreground">
          Cari
        </span>
      </button>
    );
  } else {
    body = (
      <button
        type="button"
        disabled={disabled}
        onClick={openPicker}
        className={cn(
          "flex w-full cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-5 py-6 text-center transition-colors disabled:opacity-60",
          getDropzoneTone(isDragging)
        )}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Upload className="size-5" />
        </span>
        <span className="mt-2.5 text-xs font-semibold text-foreground">
          {isDragging ? "Lepaskan file di sini" : "Klik atau seret file ke sini"}
        </span>
        <span className="mt-0.5 text-[11px] text-muted-foreground">
          {maxLabel}
        </span>
      </button>
    );
  }

  return (
    <div
      className={className}
      onDragEnter={handleDragOver}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        className="hidden"
        onChange={(e) => {
          onSelectFile(e.target.files?.[0]);
        }}
      />
      {body}
    </div>
  );
}
