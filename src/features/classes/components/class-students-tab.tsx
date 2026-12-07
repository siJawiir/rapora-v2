"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { removeEnrollmentAction } from "@/features/classes/actions/class-group.actions";
import {
  ClassRosterToolbar,
  type StudentGenderFilter,
} from "@/features/classes/components/class-roster-toolbar";
import {
  ClassStudentRow,
  type ClassEnrollmentRow,
} from "@/features/classes/components/class-student-row";
import {
  EnrollStudentsDialog,
  type AvailableStudentOption,
} from "@/features/classes/components/enroll-students-dialog";
import { useClientPagination } from "@/hooks/use-client-pagination";

interface ClassStudentsTabProps {
  classGroupId: string;
  canManage: boolean;
  enrollments: ClassEnrollmentRow[];
  availableStudents: AvailableStudentOption[];
}

export function ClassStudentsTab({
  classGroupId,
  canManage,
  enrollments,
  availableStudents,
}: ClassStudentsTabProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [genderFilter, setGenderFilter] = useState<StudentGenderFilter>("ALL");
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<ClassEnrollmentRow | null>(
    null
  );

  const genderFiltered = useMemo(() => {
    if (genderFilter === "ALL") return enrollments;
    return enrollments.filter((en) => en.student.gender === genderFilter);
  }, [enrollments, genderFilter]);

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
  } = useClientPagination(genderFiltered, {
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
      : "Tidak ada siswa yang cocok dengan filter atau pencarian.";

  return (
    <>
      <Card className="overflow-hidden">
        <ClassRosterToolbar
          search={search}
          onSearchChange={setSearch}
          totalItems={totalItems}
          hasEnrollments={enrollments.length > 0}
          genderFilter={genderFilter}
          onGenderFilterChange={(next) => {
            setGenderFilter(next);
            setPage(1);
          }}
          canManage={canManage}
          availableCount={availableStudents.length}
          onOpenEnroll={() => {
            setEnrollOpen(true);
          }}
        />

        <CardContent className="divide-y divide-border/70 p-0">
          {paginatedItems.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              {emptyMessage}
            </p>
          ) : (
            paginatedItems.map((en, idx) => (
              <ClassStudentRow
                key={en.id}
                enrollment={en}
                displayOrder={(page - 1) * pageSize + idx + 1}
                canManage={canManage}
                disabled={isPending}
                onRemove={setRemoveTarget}
              />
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
          <EnrollStudentsDialog
            open={enrollOpen}
            onOpenChange={setEnrollOpen}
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
                ? `${removeTarget.student.fullName} akan dikeluarkan dari rombel ini.`
                : ""
            }
            confirmLabel="Keluarkan"
            isLoading={isPending}
            onConfirm={confirmRemove}
          />
        </>
      )}
    </>
  );
}
