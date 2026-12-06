"use client";

import { Archive, Pencil, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import type { SubjectRowItem } from "@/features/settings/components/subject-dialog";

interface SubjectRowCardProps {
  subject: SubjectRowItem;
  onEdit: (subject: SubjectRowItem) => void;
  onToggleArchive: (subject: SubjectRowItem) => void;
}

export function SubjectRowCard({
  subject: sub,
  onEdit,
  onToggleArchive,
}: SubjectRowCardProps): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{sub.code}</Badge>
          <span className="font-semibold text-foreground">{sub.name}</span>
          {sub.isHomeroomDefault && (
            <Badge variant="default">Default Wali Kelas</Badge>
          )}
          {sub.status !== "ACTIVE" && (
            <StatusBadge status="archived" label="Arsip" />
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Jenis: {sub.kind} · Kelompok: {sub.group}
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Edit mapel"
          onClick={() => {
            onEdit(sub);
          }}
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={
            sub.status === "ACTIVE" ? "Arsipkan mapel" : "Aktifkan mapel"
          }
          onClick={() => {
            onToggleArchive(sub);
          }}
        >
          {sub.status === "ACTIVE" ? (
            <Archive className="size-4 text-muted-foreground" />
          ) : (
            <RotateCcw className="size-4 text-emerald-600" />
          )}
        </Button>
      </div>
    </div>
  );
}
