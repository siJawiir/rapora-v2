"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/feedback/empty-state";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { deleteLearningObjectiveAction } from "@/features/settings/actions/curriculum.actions";
import { ObjectiveDialog } from "@/features/settings/components/objective-dialog";

export interface ObjectiveRowItem {
  id: string;
  code: string;
  description: string;
  domain: string;
  termType: string | null;
  kktp: number | null;
  subject: { id: string; code: string; name: string };
  gradeLevel: { id: string; name: string };
}

interface ObjectivesTabProps {
  objectives: ObjectiveRowItem[];
  subjects: { id: string; code: string; name: string }[];
  gradeLevels: { id: string; name: string; phase: string }[];
}

export function ObjectivesTab({
  objectives,
  subjects,
  gradeLevels,
}: ObjectivesTabProps): React.JSX.Element {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ObjectiveRowItem | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  function confirmDelete(): void {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteLearningObjectiveAction({ id: deleteTarget.id });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("TP/KD dihapus dari bank aktif.");
      setDeleteTarget(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => { setDialogOpen(true); }}>
          <Plus className="size-4" />
          <span>Tambah TP / KD</span>
        </Button>
      </div>

      {objectives.length === 0 ? (
        <EmptyState
          title="Belum ada TP / KD tersimpan"
          description="Tambahkan Tujuan Pembelajaran (Kurikulum Nasional) atau KD (K-13) untuk digunakan pada gradebook dan AI deskripsi rapor."
          actionLabel="Tambah TP / KD Pertama"
          onAction={() => { setDialogOpen(true); }}
        />
      ) : (
        <Card>
          <CardContent className="divide-y divide-border/60 p-0">
            {objectives.map((obj) => (
              <div
                key={obj.id}
                className="flex items-start justify-between gap-3 px-4 py-3 text-sm"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="default">{obj.code}</Badge>
                    <Badge variant="outline">{obj.subject.name}</Badge>
                    <Badge variant="secondary">{obj.gradeLevel.name}</Badge>
                    <Badge variant="outline">{obj.domain}</Badge>
                  </div>
                  <p className="text-foreground">{obj.description}</p>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Hapus TP/KD"
                  onClick={() => { setDeleteTarget(obj); }}
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <ObjectiveDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        subjects={subjects}
        gradeLevels={gradeLevels}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus TP / KD?"
        description={
          deleteTarget
            ? `TP/KD ${deleteTarget.code} pada ${deleteTarget.subject.name} akan dinonaktifkan.`
            : ""
        }
        confirmLabel="Hapus"
        isLoading={isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
