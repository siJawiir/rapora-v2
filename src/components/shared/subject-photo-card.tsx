"use client";

import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { SubjectPhotoItem } from "@/lib/subject-photo-helpers";

interface SubjectPhotoCardProps {
  photo: SubjectPhotoItem;
  canWrite: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  isBusy: boolean;
  onSaveCaption: (id: string, caption: string) => void;
  onToggleReport: (id: string, next: boolean) => void;
  onMove: (id: string, direction: "up" | "down") => void;
  onRequestDelete: (photo: SubjectPhotoItem) => void;
}

export function SubjectPhotoCard({
  photo,
  canWrite,
  canMoveUp,
  canMoveDown,
  isBusy,
  onSaveCaption,
  onToggleReport,
  onMove,
  onRequestDelete,
}: SubjectPhotoCardProps): React.JSX.Element {
  const [captionDraft, setCaptionDraft] = useState(photo.caption ?? "");

  function commitCaption(): void {
    const trimmed = captionDraft.trim();
    const current = photo.caption ?? "";
    if (!canWrite || trimmed === current) return;
    onSaveCaption(photo.id, trimmed);
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-card p-2.5 shadow-2xs">
      <div className="relative overflow-hidden rounded-lg bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.url}
          alt={photo.caption ?? "Foto kegiatan siswa"}
          className="aspect-[4/3] w-full object-cover"
          loading="lazy"
        />
        {photo.showInReport ? (
          <Badge variant="success" className="absolute top-2 left-2 text-[10px]">
            Tampil di Rapor
          </Badge>
        ) : null}
      </div>

      <Input
        value={captionDraft}
        disabled={!canWrite || isBusy}
        maxLength={160}
        placeholder="Keterangan kegiatan (opsional)..."
        onChange={(e) => {
          setCaptionDraft(e.target.value);
        }}
        onBlur={commitCaption}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.currentTarget.blur();
          }
        }}
        className="h-8 text-xs"
      />

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <Switch
            size="sm"
            checked={photo.showInReport}
            disabled={!canWrite || isBusy}
            onCheckedChange={(checked) => {
              onToggleReport(photo.id, checked);
            }}
          />
          <span>Di rapor</span>
        </label>

        {canWrite ? (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              disabled={!canMoveUp || isBusy}
              title="Geser kiri"
              onClick={() => {
                onMove(photo.id, "up");
              }}
            >
              <ChevronLeft className="size-3.5" />
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              disabled={!canMoveDown || isBusy}
              title="Geser kanan"
              onClick={() => {
                onMove(photo.id, "down");
              }}
            >
              <ChevronRight className="size-3.5" />
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant="ghost"
              disabled={isBusy}
              title="Hapus foto"
              onClick={() => {
                onRequestDelete(photo);
              }}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
