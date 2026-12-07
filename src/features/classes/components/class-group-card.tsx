"use client";

import { ArrowRight, BookOpenCheck, Pencil, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ClassGroupCardItem } from "@/features/classes/schemas/class.schemas";

interface ClassGroupCardProps {
  classGroup: ClassGroupCardItem;
  canManage: boolean;
  onEdit: (cg: ClassGroupCardItem) => void;
}

export function ClassGroupCard({
  classGroup: cg,
  canManage,
  onEdit,
}: ClassGroupCardProps): React.JSX.Element {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Badge variant="outline" className="mb-1.5">
              {cg.gradeLevel.name} · Fase {cg.gradeLevel.phase}
            </Badge>
            <CardTitle>{cg.name}</CardTitle>
          </div>
          {canManage && (
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Edit rombel"
              onClick={() => {
                onEdit(cg);
              }}
            >
              <Pencil className="size-4" />
            </Button>
          )}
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
          <span>
            {canManage
              ? "Kelola Siswa & Guru Mapel"
              : "Lihat Siswa & Guru Mapel"}
          </span>
          <ArrowRight className="size-3.5" />
        </Button>
      </CardContent>
    </Card>
  );
}
