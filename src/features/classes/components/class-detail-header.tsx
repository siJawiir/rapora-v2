"use client";

import { ArrowLeft, Pencil, School } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClassDialog } from "@/features/classes/components/class-dialog";
import type { ClassGroupCardItem } from "@/features/classes/schemas/class.schemas";
import { cn } from "@/lib/utils";

interface ClassDetailHeaderProps {
  academicYearId: string;
  academicYearName: string;
  classGroup: ClassGroupCardItem;
  maleCount: number;
  femaleCount: number;
  totalSubjects: number;
  availableStudentCount: number;
  canManage: boolean;
  gradeLevels: { id: string; name: string; phase: string }[];
  staffList: { id: string; fullName: string }[];
}

export function ClassDetailHeader({
  academicYearId,
  academicYearName,
  classGroup,
  maleCount,
  femaleCount,
  totalSubjects,
  availableStudentCount,
  canManage,
  gradeLevels,
  staffList,
}: ClassDetailHeaderProps): React.JSX.Element {
  const [editOpen, setEditOpen] = useState(false);
  const homeroomName = classGroup.homeroomStaff?.fullName ?? null;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 h-8 gap-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground"
          render={<Link href="/app/classes" />}
        >
          <ArrowLeft className="size-3.5" />
          <span>Kembali ke Daftar Rombel</span>
        </Button>

        {canManage && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-8 gap-1.5 rounded-lg text-xs"
            onClick={() => {
              setEditOpen(true);
            }}
          >
            <Pencil className="size-3.5" />
            <span>Edit Info Rombel</span>
          </Button>
        )}
      </div>

      <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3.5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <School className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-lg font-semibold tracking-[-0.02em] text-foreground sm:text-xl">
                Rombel {classGroup.name}
              </h1>
              <Badge variant="outline">
                {classGroup.gradeLevel.name} · Fase {classGroup.gradeLevel.phase}
              </Badge>
              {classGroup.program && (
                <Badge variant="secondary">{classGroup.program}</Badge>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Tahun Ajaran {academicYearName}
            </p>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-3.5 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-muted-foreground">Wali Kelas</dt>
            <dd
              className={cn(
                "mt-0.5 truncate text-sm font-medium",
                homeroomName
                  ? "text-foreground"
                  : "text-amber-600 dark:text-amber-400"
              )}
            >
              {homeroomName ?? "Belum ditetapkan"}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-muted-foreground">Anggota Rombel</dt>
            <dd className="mt-0.5 text-sm font-medium text-foreground tabular-nums">
              {classGroup.studentCount} siswa
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                ({maleCount} L · {femaleCount} P)
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-xs text-muted-foreground">Mapel Terpetakan</dt>
            <dd className="mt-0.5 text-sm font-medium text-foreground tabular-nums">
              {classGroup.assignmentCount} / {totalSubjects} mapel
            </dd>
          </div>

          <div>
            <dt className="text-xs text-muted-foreground">Belum Masuk Rombel</dt>
            <dd className="mt-0.5 text-sm font-medium text-foreground tabular-nums">
              {availableStudentCount} siswa aktif
            </dd>
          </div>
        </dl>
      </section>

      {canManage && (
        <ClassDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          academicYearId={academicYearId}
          editing={classGroup}
          gradeLevels={gradeLevels}
          staffList={staffList}
        />
      )}
    </>
  );
}
