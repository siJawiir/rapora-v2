"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ListSearchInput,
  PaginationBar,
} from "@/components/ui/pagination-bar";
import { deleteTeachingAssignmentAction } from "@/features/classes/actions/class-assignment.actions";
import { AssignTeacherCard } from "@/features/classes/components/assign-teacher-card";
import { HomeroomBulkCard } from "@/features/classes/components/homeroom-bulk-card";
import type { MasterSubjectOption } from "@/features/classes/utils/homeroom-helper";
import { useClientPagination } from "@/hooks/use-client-pagination";

interface AssignmentRow {
  id: string;
  subject: { id: string; code: string; name: string };
  staff: { id: string; fullName: string };
}

interface ClassAssignmentsTabProps {
  classGroupId: string;
  canManage: boolean;
  homeroomStaffName: string | null;
  assignments: AssignmentRow[];
  subjects: MasterSubjectOption[];
  staffList: { id: string; fullName: string }[];
}

export function ClassAssignmentsTab({
  classGroupId,
  canManage,
  homeroomStaffName,
  assignments,
  subjects,
  staffList,
}: ClassAssignmentsTabProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<AssignmentRow | null>(null);

  const {
    search,
    setSearch,
    page,
    setPage,
    pageSize,
    setPageSize,
    paginatedItems,
    totalItems,
    totalPages,
  } = useClientPagination(assignments, {
    searchFilter: (a, q) =>
      a.subject.name.toLowerCase().includes(q) ||
      a.subject.code.toLowerCase().includes(q) ||
      a.staff.fullName.toLowerCase().includes(q),
  });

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

  const emptyMessage =
    assignments.length === 0
      ? "Belum ada guru mapel yang ditugaskan."
      : "Tidak ada penugasan yang cocok dengan pencarian.";

  return (
    <div className="space-y-4">
      {canManage && (
        <>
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
        </>
      )}

      <Card className="overflow-hidden">
        <CardHeader className="space-y-3 border-b border-border pb-4">
          <CardTitle>Penugasan Aktif ({assignments.length})</CardTitle>
          {assignments.length > 0 && (
            <ListSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari mapel atau nama guru..."
              totalCount={totalItems}
            />
          )}
        </CardHeader>
        <CardContent className="space-y-2 pt-4">
          {paginatedItems.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {emptyMessage}
            </p>
          ) : (
            paginatedItems.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border px-3.5 py-2.5 text-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{a.subject.code}</Badge>
                  <span className="font-medium text-foreground">
                    {a.subject.name}
                  </span>
                  <span className="text-muted-foreground">→</span>
                  <span className="font-medium text-primary">
                    {a.staff.fullName}
                  </span>
                </div>
                {canManage && (
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Hapus penugasan"
                    disabled={isPending}
                    onClick={() => { setDeleteTarget(a); }}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                )}
              </div>
            ))
          )}
        </CardContent>
        <PaginationBar
          currentPage={page}
          pageSize={pageSize}
          totalItems={totalItems}
          totalPages={totalPages}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </Card>

      {canManage && (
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
      )}
    </div>
  );
}
