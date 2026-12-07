"use client";

import { ArrowRight, Pencil } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Scrollable } from "@/components/ui/scrollable";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  return (
    <Card className="overflow-hidden">
      <Scrollable orientation="horizontal">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rombel</TableHead>
              <TableHead>Tingkat</TableHead>
              <TableHead>Wali Kelas</TableHead>
              <TableHead className="text-right">Siswa</TableHead>
              <TableHead className="text-right">Mapel</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {classGroups.map((cg) => (
              <TableRow key={cg.id}>
                <TableCell>
                  <Link
                    href={`/app/classes/${cg.id}`}
                    className="font-medium text-foreground hover:text-primary hover:underline"
                  >
                    {cg.name}
                  </Link>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {cg.gradeLevel.name} · Fase {cg.gradeLevel.phase}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {cg.homeroomStaff?.fullName ?? (
                    <span className="text-amber-600 dark:text-amber-400">
                      Belum ditetapkan
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-right text-sm font-medium tabular-nums">
                  {cg.studentCount}
                  {cg.capacity ? ` / ${cg.capacity}` : ""}
                </TableCell>
                <TableCell className="text-right text-sm font-medium tabular-nums">
                  {cg.assignmentCount}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {canManage && (
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Edit rombel ${cg.name}`}
                        onClick={() => {
                          onEdit(cg);
                        }}
                      >
                        <Pencil className="size-3.5 text-muted-foreground" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 gap-1 rounded-lg text-xs"
                      render={<Link href={`/app/classes/${cg.id}`} />}
                    >
                      <span>{canManage ? "Kelola" : "Lihat"}</span>
                      <ArrowRight className="size-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Scrollable>
    </Card>
  );
}
