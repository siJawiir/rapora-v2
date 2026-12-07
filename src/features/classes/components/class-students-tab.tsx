"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ListSearchInput,
  PaginationBar,
} from "@/components/ui/pagination-bar";
import { removeEnrollmentAction } from "@/features/classes/actions/class-group.actions";
import { ClassEnrollCard } from "@/features/classes/components/class-enroll-card";
import { useClientPagination } from "@/hooks/use-client-pagination";

interface EnrollmentRow {
  id: string;
  rollNumber: number | null;
  student: {
    id: string;
    fullName: string;
    nis: string | null;
    nisn: string | null;
    gender: "L" | "P";
  };
}

interface AvailableStudent {
  id: string;
  fullName: string;
  nisn: string | null;
  gender: "L" | "P";
}

interface ClassStudentsTabProps {
  classGroupId: string;
  canManage: boolean;
  enrollments: EnrollmentRow[];
  availableStudents: AvailableStudent[];
}

export function ClassStudentsTab({
  classGroupId,
  canManage,
  enrollments,
  availableStudents,
}: ClassStudentsTabProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [removeTarget, setRemoveTarget] = useState<EnrollmentRow | null>(null);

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
  } = useClientPagination(enrollments, {
    searchFilter: (en, q) =>
      en.student.fullName.toLowerCase().includes(q) ||
      (en.student.nis?.toLowerCase().includes(q) ?? false) ||
      (en.student.nisn?.toLowerCase().includes(q) ?? false),
  });

  function confirmRemove(): void {
    if (!removeTarget) return;
    startTransition(async () => {
      const res = await removeEnrollmentAction({
        enrollmentId: removeTarget.id,
        classGroupId,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Siswa dikeluarkan dari rombel.");
      setRemoveTarget(null);
      router.refresh();
    });
  }

  const emptyMessage =
    enrollments.length === 0
      ? "Belum ada siswa di rombel ini."
      : "Tidak ada siswa yang cocok dengan pencarian.";

  const cardSpanClass = canManage
    ? "overflow-hidden lg:col-span-2"
    : "overflow-hidden lg:col-span-3";

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className={cardSpanClass}>
        <CardHeader className="space-y-3 border-b border-border pb-4">
          <CardTitle>Daftar Anggota Rombel ({enrollments.length})</CardTitle>
          {enrollments.length > 0 && (
            <ListSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Cari nama, NIS, atau NISN siswa..."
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
            paginatedItems.map((en, idx) => (
              <div
                key={en.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border px-3.5 py-2.5 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-6 text-xs font-semibold text-muted-foreground tabular-nums">
                    {en.rollNumber ?? (page - 1) * pageSize + idx + 1}.
                  </span>
                  <div className="min-w-0">
                    <Link
                      href={`/app/students/${en.student.id}`}
                      className="truncate font-medium text-foreground hover:text-primary hover:underline"
                    >
                      {en.student.fullName}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {en.student.gender === "L" ? "L" : "P"} · NISN{" "}
                      {en.student.nisn ?? "-"}
                    </p>
                  </div>
                </div>
                {canManage && (
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Keluarkan dari rombel"
                    disabled={isPending}
                    onClick={() => { setRemoveTarget(en); }}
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
        <>
          <ClassEnrollCard
            classGroupId={classGroupId}
            availableStudents={availableStudents}
          />

          <ConfirmDialog
            open={Boolean(removeTarget)}
            onOpenChange={(open) => {
              if (!open) setRemoveTarget(null);
            }}
            title="Keluarkan Siswa dari Rombel?"
            description={
              removeTarget
                ? `${removeTarget.student.fullName} akan ditarik ke status withdrawn pada rombel ini.`
                : ""
            }
            confirmLabel="Keluarkan"
            isLoading={isPending}
            onConfirm={confirmRemove}
          />
        </>
      )}
    </div>
  );
}
