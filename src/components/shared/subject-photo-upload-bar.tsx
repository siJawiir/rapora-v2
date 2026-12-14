"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_PHOTOS_PER_STUDENT_SUBJECT } from "@/lib/subject-photo-helpers";

interface SubjectPhotoUploadBarProps {
  captionDraft: string;
  isUploading: boolean;
  quotaReached: boolean;
  onCaptionChange: (value: string) => void;
  onSelectFiles: (files: File[]) => void;
}

export function SubjectPhotoUploadBar({
  captionDraft,
  isUploading,
  quotaReached,
  onCaptionChange,
  onSelectFiles,
}: SubjectPhotoUploadBarProps): React.JSX.Element {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-dashed border-border bg-muted/25 p-3 sm:flex-row sm:items-center">
      <Input
        value={captionDraft}
        disabled={isUploading || quotaReached}
        maxLength={160}
        placeholder="Keterangan singkat foto (opsional)..."
        onChange={(e) => {
          onCaptionChange(e.target.value);
        }}
        className="h-9 flex-1 bg-background text-xs"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length > 0) {
            onSelectFiles(files);
          }
        }}
      />
      <Button
        type="button"
        size="sm"
        disabled={isUploading || quotaReached}
        onClick={() => {
          fileInputRef.current?.click();
        }}
        className="h-9 shrink-0"
      >
        {isUploading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <ImagePlus className="size-4" />
        )}
        <span>
          {quotaReached ? `Kuota Penuh (${MAX_PHOTOS_PER_STUDENT_SUBJECT})` : "Unggah Foto"}
        </span>
      </Button>
    </div>
  );
}
