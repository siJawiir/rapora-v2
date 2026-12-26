"use client";

import { ExternalLink, Info, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SearchInput } from "@/components/ui/search-input";
import { deleteTeachingObjectiveAction } from "@/features/teaching/actions/teaching.actions";
import { TeachingObjectiveDialog } from "@/features/teaching/components/teaching-objective-dialog";
import { TeachingObjectiveRow } from "@/features/teaching/components/teaching-objective-row";
import type { TeachingObjectiveItem } from "@/features/teaching/types/teaching.types";

interface TeachingObjectivesTabProps {
  teachingAssignmentId: string;
  gradeLevelName: string;
  parallelClassNames: string[];
  objectives: TeachingObjectiveItem[];
  canManageObjectives: boolean;
  isK13: boolean;
}

export function TeachingObjectivesTab({
  teachingAssignmentId,
  gradeLevelName,
  parallelClassNames,
  objectives,
  canManageObjectives,
  isK13,
}: TeachingObjectivesTabProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] =
    useState<TeachingObjectiveItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return objectives;
    return objectives.filter(
      (obj) =>
        obj.code.toLowerCase().includes(q) ||
        obj.description.toLowerCase().includes(q)
    );
  }, [objectives, search]);

  function confirmDelete(): void {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteTeachingObjectiveAction({
        teachingAssignmentId,
        objectiveId: deleteTarget.id,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(`TP/KD ${deleteTarget.code} diarsipkan.`);
      setDeleteTarget(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[20px] border border-border bg-muted/30 px-3.5 py-2.5 text-xs">
        <div className="flex items-start gap-2 text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            Standar TP/KD Bersama <strong className="font-semibold text-foreground">{gradeLevelName}</strong>
            {parallelClassNames.length > 0
              ? ` — berlaku seragam untuk rombel: ${parallelClassNames.join(", ")}.`
              : "."}{" "}
            Pengelolaan dilakukan terpusat melalui menu Kurikulum.
          </p>
        </div>

        {canManageObjectives ? (
          <Button size="xs" variant="outline" render={<Link href="/app/settings/curriculum" />}>
            <span>Kelola di Kurikulum</span>
            <ExternalLink className="size-3" />
          </Button>
        ) : null}
      </div>

      <Card padding="none" className="overflow-hidden rounded-[24px] sm:rounded-[28px]">
        <CardHeader className="flex flex-col gap-2.5 border-b border-border p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <SearchInput
            size="sm"
            value={search}
            onChange={setSearch}
            placeholder="Cari kode atau uraian TP / KD..."
            className="w-full sm:max-w-xs"
          />
          {canManageObjectives ? (
            <Button
              type="button"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => { setAddOpen(true); }}
            >
              <Plus />
              <span>Tambah TP / KD</span>
            </Button>
          ) : null}
        </CardHeader>

        <CardContent className="divide-y divide-border/70 p-0">
          {filtered.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              {objectives.length === 0
                ? "Belum ada TP / KD standar pada tingkat ini. Hubungi Wakasek Kurikulum / Admin untuk menambahkannya."
                : "Tidak ada TP / KD yang cocok dengan pencarian."}
            </p>
          ) : (
            filtered.map((obj) => (
              <TeachingObjectiveRow
                key={obj.id}
                objective={obj}
                isK13={isK13}
                canManageObjectives={canManageObjectives}
                isPending={isPending}
                onArchive={setDeleteTarget}
              />
            ))
          )}
        </CardContent>
      </Card>

      {canManageObjectives ? (
        <TeachingObjectiveDialog
          open={addOpen}
          onOpenChange={setAddOpen}
          teachingAssignmentId={teachingAssignmentId}
          isK13={isK13}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(next) => { if (!next) setDeleteTarget(null); }}
        title="Arsipkan TP / KD?"
        description={
          deleteTarget
            ? `TP/KD "${deleteTarget.code}" akan diarsipkan untuk seluruh rombel pada tingkat ini.`
            : ""
        }
        confirmLabel="Arsipkan TP / KD"
        isLoading={isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
