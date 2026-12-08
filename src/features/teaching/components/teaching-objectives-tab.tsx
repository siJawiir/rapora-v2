"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ListSearchInput } from "@/components/ui/pagination-bar";
import { deleteTeachingObjectiveAction } from "@/features/teaching/actions/teaching.actions";
import { TeachingObjectiveDialog } from "@/features/teaching/components/teaching-objective-dialog";
import type { TeachingObjectiveItem } from "@/features/teaching/types/teaching.types";

interface TeachingObjectivesTabProps {
  teachingAssignmentId: string;
  objectives: TeachingObjectiveItem[];
  canManageObjectives: boolean;
  isK13: boolean;
}

function getDomainLabel(domain: TeachingObjectiveItem["domain"]): string {
  if (domain === "KI3_KNOWLEDGE") return "KI-3 Pengetahuan";
  if (domain === "KI4_SKILL") return "KI-4 Keterampilan";
  return "Umum";
}

export function TeachingObjectivesTab({
  teachingAssignmentId,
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
      toast.success(`TP/KD ${deleteTarget.code} dihapus.`);
      setDeleteTarget(null);
      router.refresh();
    });
  }

  return (
    <>
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <ListSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari kode atau uraian TP / KD..."
            totalCount={filtered.length}
          />
          {canManageObjectives && (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setAddOpen(true);
              }}
            >
              <Plus className="size-4" />
              <span>Tambah TP / KD</span>
            </Button>
          )}
        </CardHeader>

        <CardContent className="divide-y divide-border/70 p-0">
          {filtered.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              {objectives.length === 0
                ? "Belum ada TP / KD untuk mata pelajaran dan tingkat ini."
                : "Tidak ada TP / KD yang cocok dengan pencarian."}
            </p>
          ) : (
            filtered.map((obj) => (
              <div
                key={obj.id}
                className="flex items-start justify-between gap-3 px-4 py-3.5"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="default">{obj.code}</Badge>
                    {isK13 && (
                      <Badge variant="outline">
                        {getDomainLabel(obj.domain)}
                      </Badge>
                    )}
                    {obj.termType && (
                      <Badge variant="outline">{obj.termType}</Badge>
                    )}
                    {obj.kktp !== null && (
                      <span className="text-xs text-muted-foreground tabular-nums">
                        KKTP {obj.kktp}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-foreground">{obj.description}</p>
                  {obj.shortDescription && (
                    <p className="text-xs text-muted-foreground">
                      Ringkasan rapor: {obj.shortDescription}
                    </p>
                  )}
                </div>

                {canManageObjectives && (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    disabled={isPending}
                    aria-label={`Hapus ${obj.code}`}
                    onClick={() => {
                      setDeleteTarget(obj);
                    }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <TeachingObjectiveDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        teachingAssignmentId={teachingAssignmentId}
        isK13={isK13}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(next) => {
          if (!next) setDeleteTarget(null);
        }}
        title="Hapus TP / KD?"
        description={
          deleteTarget
            ? `TP/KD "${deleteTarget.code}" akan dihapus dari tingkat kelas ini.`
            : ""
        }
        confirmLabel="Hapus TP / KD"
        isLoading={isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
