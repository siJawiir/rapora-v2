"use client";

import { Eye, Plus, UserPlus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DataTableActionButton } from "@/components/ui/data-table-actions";
import { getStudentColumns } from "@/features/students/components/student-columns";
import { StudentDialog } from "@/features/students/components/student-dialog";
import type { StudentTableRow } from "@/features/students/schemas/student.schemas";

interface StudentsTableProps {
  rows: StudentTableRow[];
  canManage: boolean;
  canManageUsers: boolean;
}

export function StudentsTable({
  rows,
  canManage,
  canManageUsers,
}: StudentsTableProps): React.JSX.Element {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<StudentTableRow | null>(null);

  const columns = useMemo(() => getStudentColumns(), []);

  function openNew(): void {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(row: StudentTableRow): void {
    setEditing(row);
    setDialogOpen(true);
  }

  const toolbarActions =
    canManage || canManageUsers ? (
      <div className="flex flex-wrap items-center gap-2">
        {canManageUsers && (
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/app/settings/users" />}
          >
            <UserPlus className="size-4" />
            <span>Undang Siswa / Wali</span>
          </Button>
        )}
        {canManage && (
          <Button size="sm" onClick={openNew}>
            <Plus className="size-4" />
            <span>Tambah Siswa</span>
          </Button>
        )}
      </div>
    ) : undefined;

  const emptyDescription = canManage
    ? "Tambahkan siswa baru atau undang calon siswa melalui modul SPMB."
    : "Belum ada data siswa terdaftar di sekolah ini.";

  return (
    <>
      <DataTable
        columns={columns}
        data={rows}
        getRowId={(r) => r.id}
        enableSearch
        searchPlaceholder="Cari nama siswa, NIS, NISN, atau wali..."
        onEdit={canManage ? openEdit : undefined}
        renderActions={(row) => (
          <DataTableActionButton
            icon={<Eye className="size-4" />}
            label="Lihat detail & wali"
            variant="view"
            href={`/app/students/${row.id}`}
          />
        )}
        toolbarRight={toolbarActions}
        emptyTitle="Belum ada data siswa"
        emptyDescription={emptyDescription}
      />

      {canManage && (
        <StudentDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          editing={editing}
        />
      )}
    </>
  );
}
