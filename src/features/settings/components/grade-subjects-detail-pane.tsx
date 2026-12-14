"use client";

import { ArrowLeft, Copy, Layers, Plus, Sparkles } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { GradeSubjectRowItem } from "@/features/settings/components/grade-subject-dialog";
import { GradeSubjectRow } from "@/features/settings/components/grade-subject-row";

interface GradeSubjectsDetailPaneProps {
  academicYearName: string | null;
  levelName: string;
  levelPhase: string;
  classNames: string[];
  items: GradeSubjectRowItem[];
  hasAvailableSubjects: boolean;
  hasSourceLevels: boolean;
  isPending: boolean;
  onBackToLevels: () => void;
  onOpenCopy: () => void;
  onSeedFromMaster: () => void;
  onOpenAdd: () => void;
  onEdit: (item: GradeSubjectRowItem) => void;
  onDelete: (item: GradeSubjectRowItem) => void;
}

export function GradeSubjectsDetailPane({
  academicYearName,
  levelName,
  levelPhase,
  classNames,
  items,
  hasAvailableSubjects,
  hasSourceLevels,
  isPending,
  onBackToLevels,
  onOpenCopy,
  onSeedFromMaster,
  onOpenAdd,
  onEdit,
  onDelete,
}: GradeSubjectsDetailPaneProps): React.JSX.Element {
  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <button
            type="button"
            onClick={onBackToLevels}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline lg:hidden"
          >
            <ArrowLeft className="size-3.5" />
            <span>Semua Tingkat</span>
          </button>
          <h3 className="text-base font-semibold text-foreground">
            {levelName} · Fase {levelPhase}
          </h3>
          <p className="text-xs text-muted-foreground">
            TA {academicYearName ?? "-"} ·{" "}
            {classNames.length > 0
              ? `Berlaku otomatis untuk rombel: ${classNames.join(", ")}`
              : "Belum ada rombel pada tingkat ini"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasSourceLevels ? (
            <Button type="button" size="sm" variant="outline" onClick={onOpenCopy}>
              <Copy className="size-3.5" />
              <span>Salin Tingkat Lain</span>
            </Button>
          ) : null}
          {hasAvailableSubjects ? (
            <Button type="button" size="sm" variant="outline" disabled={isPending} onClick={onSeedFromMaster}>
              <Sparkles className="size-3.5 text-primary" />
              <span>Isi dari Master Mapel</span>
            </Button>
          ) : null}
          <Button type="button" size="sm" disabled={!hasAvailableSubjects} onClick={onOpenAdd}>
            <Plus className="size-4" />
            <span>Tambah Mapel</span>
          </Button>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Layers className="size-6" />}
          title={`Belum ada struktur mapel untuk ${levelName}`}
          description='Klik "Isi dari Master Mapel" untuk memasukkan seluruh mapel aktif, atau pilih "Tambah Mapel" satu per satu.'
          action={
            hasAvailableSubjects ? (
              <Button size="sm" disabled={isPending} onClick={onSeedFromMaster}>
                <Sparkles className="size-4" />
                <span>Isi dari Master Mapel</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="divide-y divide-border/70 p-0">
            {items.map((item) => (
              <GradeSubjectRow
                key={item.id}
                item={item}
                disabled={isPending}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
