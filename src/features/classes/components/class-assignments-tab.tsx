"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { deleteTeachingAssignmentAction } from "@/features/classes/actions/class-assignment.actions";
import { AssignTeacherCard } from "@/features/classes/components/assign-teacher-card";
import { HomeroomBulkCard } from "@/features/classes/components/homeroom-bulk-card";
import type { MasterSubjectOption } from "@/features/classes/utils/homeroom-helper";

interface AssignmentRow {
  id: string;
  subject: { id: string; code: string; name: string };
  staff: { id: string; fullName: string };
}

interface ClassAssignmentsTabProps {
  classGroupId: string;
  homeroomStaffName: string | null;
  assignments: AssignmentRow[];
  subjects: MasterSubjectOption[];
  staffList: { id: string; fullName: string }[];
}

export function ClassAssignmentsTab({
  classGroupId,
  homeroomStaffName,
  assignments,
  subjects,
  staffList,
}: ClassAssignmentsTabProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<AssignmentRow | null>(null);

  function confirmDelete(): void {
    if (!deleteTarget) return;
    startTransition(async () => {
      const res = await deleteTeachingAssignmentAction({
        id: deleteTarget.id,
        classGroupId,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Penugasan mapel dihapus.");
      setDeleteTarget(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <HomeroomBulkCard
        classGroupId={classGroupId}
        homeroomStaffName={homeroomStaffName}
        subjects={subjects}
      />

      <AssignTeacherCard
        classGroupId={classGroupId}
        subjects={subjects}
        staffList={staffList}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Penugasan Aktif ({assignments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {assignments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada guru mapel yang ditugaskan.
            </p>
          ) : (
            assignments.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border/70 px-3.5 py-2.5 text-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{a.subject.code}</Badge>
                  <span className="font-semibold">{a.subject.name}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="font-semibold text-primary">
                    {a.staff.fullName}
                  </span>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Hapus penugasan"
                  disabled={isPending}
                  onClick={() => { setDeleteTarget(a); }}
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus Penugasan Mapel?"
        description={
          deleteTarget
            ? `Penugasan ${deleteTarget.staff.fullName} untuk ${deleteTarget.subject.name} akan dihapus.`
            : ""
        }
        confirmLabel="Hapus"
        isLoading={isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
