"use client";

import { ArrowLeft, Pencil, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ExtracurricularOption } from "@/features/assessment/types/assessment.types";

interface ExtracurricularDetailHeaderProps {
  extra: ExtracurricularOption;
  canManage: boolean;
  onEdit: () => void;
  onAddMembers: () => void;
  onBackToList: () => void;
}

export function ExtracurricularDetailHeader({
  extra,
  canManage,
  onEdit,
  onAddMembers,
  onBackToList,
}: ExtracurricularDetailHeaderProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline lg:hidden"
        >
          <ArrowLeft className="size-3.5" />
          <span>Semua Ekstrakurikuler</span>
        </button>
        <h2 className="truncate text-base font-semibold text-foreground">{extra.name}</h2>
        <p className="text-xs text-muted-foreground">
          {extra.memberCount} anggota
          {extra.schedule ? ` · ${extra.schedule}` : ""}
        </p>
      </div>

      {canManage ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" variant="outline" onClick={onEdit} className="h-9 sm:h-8">
            <Pencil className="size-3.5" />
            <span>Edit</span>
          </Button>
          <Button type="button" size="sm" onClick={onAddMembers} className="h-9 sm:h-8">
            <UserPlus className="size-3.5" />
            <span>Tambah Anggota</span>
          </Button>
        </div>
      ) : null}
    </div>
  );
}

