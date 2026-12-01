"use client";

import { Eye, Plus, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { DataTableActionButton } from "@/components/ui/data-table-actions";
import { getStudentColumns } from "@/features/students/components/student-columns";
import { StudentDialog } from "@/features/students/components/student-dialog";
import type { StudentTableRow } from "@/features/students/schemas/student.schemas";

interface StudentsTableProps {
  rows: StudentTableRow[];
}

export function StudentsTable({ rows }: StudentsTableProps): React.JSX.Element {
  const router = useRouter();
  const [search, setSearch] = useState("");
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

  return (
    <>
      <DataTable
        columns={columns}
        data={rows}
        getRowId={(r) => r.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama siswa, NIS, NISN, atau wali..."
        onEdit={openEdit}
        renderActions={(row) => (
          <DataTableActionButton
            icon={<Eye className="size-4" />}
            label="Lihat detail & wali"
            variant="view"
            onClick={() => { router.push(`/app/students/${row.id}`); }}
          />
        )}
        toolbarRight={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/app/settings/users" />}
            >
              <UserPlus className="size-4" />
              <span>Undang Siswa / Wali</span>
            </Button>
            <Button size="sm" onClick={openNew}>
              <Plus className="size-4" />
              <span>Tambah Siswa</span>
            </Button>
          </div>
        }
        emptyTitle="Belum ada data siswa"
        emptyDescription="Tambahkan siswa baru atau undang calon siswa melalui modul SPMB."
      />

      <StudentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
      />
    </>
  );
}
