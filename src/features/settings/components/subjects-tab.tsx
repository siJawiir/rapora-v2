"use client";

import { Archive, Pencil, Plus, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { toggleSubjectStatusAction } from "@/features/settings/actions/curriculum.actions";
import {
  SubjectDialog,
  type SubjectRowItem,
} from "@/features/settings/components/subject-dialog";

interface SubjectsTabProps {
  subjects: SubjectRowItem[];
}

export function SubjectsTab({ subjects }: SubjectsTabProps): React.JSX.Element {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SubjectRowItem | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<SubjectRowItem | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  function openNew(): void {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(sub: SubjectRowItem): void {
    setEditing(sub);
    setDialogOpen(true);
  }

  function confirmStatusToggle(): void {
    if (!archiveTarget) return;
    const nextStatus =
      archiveTarget.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE";
    startTransition(async () => {
      const res = await toggleSubjectStatusAction({
        id: archiveTarget.id,
        status: nextStatus,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(
        nextStatus === "ACTIVE" ? "Mapel diaktifkan." : "Mapel diarsipkan."
      );
      setArchiveTarget(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={openNew}>
          <Plus className="size-4" />
          <span>Tambah Mapel Master</span>
        </Button>
      </div>

      <Card>
        <CardContent className="divide-y divide-border/60 p-0">
          {subjects.map((sub) => (
            <div
              key={sub.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{sub.code}</Badge>
                  <span className="font-semibold text-foreground">
                    {sub.name}
                  </span>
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
                  onClick={() => { openEdit(sub); }}
                >
                  <Pencil className="size-4" />
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={
                    sub.status === "ACTIVE" ? "Arsipkan mapel" : "Aktifkan mapel"
                  }
                  onClick={() => { setArchiveTarget(sub); }}
                >
                  {sub.status === "ACTIVE" ? (
                    <Archive className="size-4 text-muted-foreground" />
                  ) : (
                    <RotateCcw className="size-4 text-emerald-600" />
                  )}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <SubjectDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
      />

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null);
        }}
        title={
          archiveTarget?.status === "ACTIVE"
            ? "Arsipkan Mata Pelajaran?"
            : "Aktifkan Kembali Mata Pelajaran?"
        }
        description={
          archiveTarget
            ? `Status mapel "${archiveTarget.name}" (${archiveTarget.code}) akan diubah.`
            : ""
        }
        confirmLabel={
          archiveTarget?.status === "ACTIVE" ? "Arsipkan" : "Aktifkan"
        }
        isLoading={isPending}
        onConfirm={confirmStatusToggle}
      />
    </div>
  );
}
