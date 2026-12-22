"use client";

import { Camera, ImagePlus, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  MAX_PHOTOS_PER_STUDENT_SUBJECT,
  MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT,
} from "@/lib/subject-photo-helpers";
import { cn } from "@/lib/utils";

interface SubjectPhotoUploadBarProps {
  variant: "empty" | "tile";
  studentName: string;
  remainingSlots: number;
  isUploading: boolean;
  onTriggerUpload: () => void;
  onDropFiles: (files: File[]) => void;
}

export function SubjectPhotoUploadBar({
  variant,
  studentName,
  remainingSlots,
  isUploading,
  onTriggerUpload,
  onDropFiles,
}: SubjectPhotoUploadBarProps): React.JSX.Element {
  const [isDragOver, setIsDragOver] = useState(false);

  function handleDragOver(e: React.DragEvent<HTMLElement>): void {
    e.preventDefault();
    if (!isUploading) setIsDragOver(true);
  }

  function handleDrop(e: React.DragEvent<HTMLElement>): void {
    e.preventDefault();
    setIsDragOver(false);
    if (isUploading) return;
    const files = Array.from(e.dataTransfer.files).filter((file) =>
      file.type.startsWith("image/")
    );
    if (files.length > 0) {
      onDropFiles(files);
    }
  }

  if (variant === "empty") {
    const firstName = studentName.trim().split(/\s+/).at(0) ?? studentName;
    return (
      <div
        onDragOver={handleDragOver}
        onDragLeave={() => {
          setIsDragOver(false);
        }}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center rounded-[20px] border border-dashed px-6 py-10 text-center transition-colors",
          isDragOver
            ? "border-primary bg-primary/8"
            : "border-border bg-muted/20"
        )}
      >
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          {isUploading ? (
            <Loader2 className="size-5 animate-spin text-primary" />
          ) : (
            <Camera className="size-5" />
          )}
        </div>
        <h3 className="text-sm font-semibold text-foreground">
          Belum ada foto untuk {firstName}
        </h3>
        <p className="mt-1 max-w-md text-xs text-muted-foreground">
          Seret foto ke sini atau unggah hingga {MAX_PHOTOS_PER_STUDENT_SUBJECT} foto kegiatan (
          {MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT} foto terbaik tampil di rapor).
        </p>
        <Button
          type="button"
          size="sm"
          disabled={isUploading}
          onClick={onTriggerUpload}
          className="mt-4"
        >
          <ImagePlus className="size-4" />
          <span>{isUploading ? "Mengunggah..." : "Pilih Foto"}</span>
        </Button>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={isUploading}
      onClick={onTriggerUpload}
      onDragOver={handleDragOver}
      onDragLeave={() => {
        setIsDragOver(false);
      }}
      onDrop={handleDrop}
      className={cn(
        "flex min-h-[240px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[20px] border border-dashed p-5 text-center transition-colors outline-none focus-visible:ring-3 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:opacity-60",
        isDragOver
          ? "border-primary bg-primary/8"
          : "border-border bg-muted/15 hover:border-primary/50 hover:bg-primary/5"
      )}
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-muted/80 text-muted-foreground">
        {isUploading ? (
          <Loader2 className="size-5 animate-spin text-primary" />
        ) : (
          <ImagePlus className="size-5" />
        )}
      </div>
      <div className="space-y-0.5">
        <p className="text-xs font-semibold text-foreground">
          {isUploading ? "Mengunggah..." : "Tambah Foto"}
        </p>
        <p className="text-[11px] text-muted-foreground">
          Sisa {remainingSlots} slot · Klik atau seret
        </p>
      </div>
    </button>
  );
}
