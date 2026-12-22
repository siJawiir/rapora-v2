"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  type DataTableColumnDef,
} from "@/components/ui/data-table";
import type { ClassGroupCardItem } from "@/features/classes/schemas/class.schemas";

interface ClassesTableViewProps {
  classGroups: ClassGroupCardItem[];
  canManage: boolean;
  onEdit: (cg: ClassGroupCardItem) => void;
}

export function ClassesTableView({
  classGroups,
  canManage,
  onEdit,
}: ClassesTableViewProps): React.JSX.Element {
  const columns = useMemo<DataTableColumnDef<ClassGroupCardItem>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Rombel",
        cell: ({ row }) => (
          <Link
            href={`/app/classes/${row.original.id}`}
            className="font-semibold text-foreground hover:text-primary hover:underline"
          >
            {row.original.name}
          </Link>
        ),
      },
      {
        id: "gradeLevel",
        accessorFn: (cg) => cg.gradeLevel.name,
        header: "Tingkat",
        cell: ({ row }) => (
          <Badge variant="outline">
            {row.original.gradeLevel.name} · Fase{" "}
            {row.original.gradeLevel.phase}
          </Badge>
        ),
      },
      {
        id: "homeroomStaff",
        accessorFn: (cg) => cg.homeroomStaff?.fullName ?? "",
        header: "Wali Kelas",
        cell: ({ row }) =>
          row.original.homeroomStaff?.fullName ?? (
            <span className="text-sm text-amber-600 dark:text-amber-400">
              Belum ditetapkan
            </span>
          ),
      },
      {
        accessorKey: "studentCount",
        header: "Siswa",
        meta: {
          headerClassName: "text-right",
          cellClassName: "text-right font-medium tabular-nums",
        },
        cell: ({ row }) => (
          <span>
            {row.original.studentCount}
            {row.original.capacity ? ` / ${row.original.capacity}` : ""}
          </span>
        ),
      },
      {
        accessorKey: "assignmentCount",
        header: "Mapel",
        meta: {
          headerClassName: "text-right",
          cellClassName: "text-right font-medium tabular-nums",
        },
        cell: ({ row }) => <span>{row.original.assignmentCount}</span>,
      },
    ],
    []
  );

  return (
    <DataTable
      columns={columns}
      data={classGroups}
      getRowId={(cg) => cg.id}
      defaultPageSize={Math.max(10, classGroups.length)}
      onEdit={canManage ? onEdit : undefined}
      renderActions={(cg) => (
        <Button
          size="sm"
          variant="outline"
          render={<Link href={`/app/classes/${cg.id}`} />}
        >
          <span>{canManage ? "Kelola" : "Lihat"}</span>
          <ArrowRight className="size-3.5" />
        </Button>
      )}
      emptyTitle="Belum ada rombel"
      emptyDescription="Rombel pada halaman ini akan muncul di sini."
    />
  );
}
