"use client";

import { ArrowRight, BookOpenCheck, Pencil, Plus, School, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClassDialog } from "@/features/classes/components/class-dialog";
import type { ClassGroupCardItem } from "@/features/classes/schemas/class.schemas";

interface ClassesGridProps {
  academicYearId: string;
  classGroups: ClassGroupCardItem[];
  gradeLevels: { id: string; name: string; phase: string }[];
  staffList: { id: string; fullName: string }[];
}

export function ClassesGrid({
  academicYearId,
  classGroups,
  gradeLevels,
  staffList,
}: ClassesGridProps): React.JSX.Element {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ClassGroupCardItem | null>(null);

  function openNew(): void {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(cg: ClassGroupCardItem): void {
    setEditing(cg);
    setDialogOpen(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={openNew}>
          <Plus className="size-4" />
          <span>Buat Rombel Baru</span>
        </Button>
      </div>

      {classGroups.length === 0 ? (
        <EmptyState
          icon={<School className="size-6" />}
          title="Belum ada rombongan belajar"
          description="Buat rombel (mis. 1A, VII-B, TK-A) untuk tahun ajaran aktif dan tetapkan wali kelasnya."
          actionLabel="Buat Rombel Pertama"
          onAction={openNew}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classGroups.map((cg) => (
            <Card key={cg.id} className="transition-shadow hover:shadow-md">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant="outline" className="mb-1.5">
                      {cg.gradeLevel.name} · Fase {cg.gradeLevel.phase}
                    </Badge>
                    <CardTitle className="text-lg">{cg.name}</CardTitle>
                  </div>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Edit rombel"
                    onClick={() => { openEdit(cg); }}
                  >
                    <Pencil className="size-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <p className="text-muted-foreground">
                  Wali Kelas:{" "}
                  <span className="font-semibold text-foreground">
                    {cg.homeroomStaff?.fullName ?? "Belum ditetapkan"}
                  </span>
                </p>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Users className="size-3.5 text-primary" />
                    {cg.studentCount} siswa
                    {cg.capacity ? ` / ${cg.capacity}` : ""}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium">
                    <BookOpenCheck className="size-3.5 text-emerald-600" />
                    {cg.assignmentCount} mapel
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  render={<Link href={`/app/classes/${cg.id}`} />}
                >
                  <span>Kelola Siswa &amp; Guru Mapel</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ClassDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        academicYearId={academicYearId}
        editing={editing}
        gradeLevels={gradeLevels}
        staffList={staffList}
      />
    </div>
  );
}
