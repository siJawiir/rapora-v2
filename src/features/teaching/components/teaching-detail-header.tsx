import { ArrowLeft, CalendarCheck2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { TeachingAssignmentDetailData } from "@/features/teaching/types/teaching.types";

interface TeachingDetailHeaderProps {
  detail: TeachingAssignmentDetailData;
}

function getCurriculumLabel(
  type: TeachingAssignmentDetailData["curriculumType"]
): string {
  if (type === "KURIKULUM_2013") return "Kurikulum 2013";
  if (type === "CUSTOM") return "Kurikulum Kustom";
  return "Kurikulum Nasional";
}

export function TeachingDetailHeader({
  detail,
}: TeachingDetailHeaderProps): React.JSX.Element {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/app/teaching"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          <span>Kembali ke Kelas Saya</span>
        </Link>

        <Button
          size="sm"
          variant="outline"
          render={
            <Link href={`/app/attendance?classId=${detail.classGroup.id}`} />
          }
        >
          <CalendarCheck2 className="size-3.5" />
          <span>Absensi Kelas {detail.classGroup.name}</span>
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              {detail.subject.name} · {detail.classGroup.name}
            </h1>
            <Badge variant="outline">{detail.subject.code}</Badge>
            <Badge variant="default">
              {detail.classGroup.gradeLevelName} · Fase{" "}
              {detail.classGroup.phase}
            </Badge>
            <Badge variant="outline" className="sm:ml-auto">
              {getCurriculumLabel(detail.curriculumType)} ·{" "}
              {detail.academicYearName}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Pengampu:{" "}
            <strong className="font-medium text-foreground">
              {detail.staffName}
            </strong>
            {detail.classGroup.homeroomStaffName
              ? ` · Wali Kelas: ${detail.classGroup.homeroomStaffName}`
              : ""}
          </p>

          <div className="grid grid-cols-2 gap-3 border-t border-border pt-4 sm:grid-cols-4">
            <div>
              <p className="text-xs text-muted-foreground">Siswa Aktif</p>
              <p className="mt-0.5 text-lg font-semibold text-foreground tabular-nums">
                {detail.students.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Bank TP / KD</p>
              <p className="mt-0.5 text-lg font-semibold text-foreground tabular-nums">
                {detail.objectives.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Asesmen Semester</p>
              <p className="mt-0.5 text-lg font-semibold text-foreground tabular-nums">
                {detail.assessments.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Rata Kehadiran</p>
              <p className="mt-0.5 text-lg font-semibold text-foreground tabular-nums">
                {detail.overallAttendanceRate === null
                  ? "—"
                  : `${detail.overallAttendanceRate}%`}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
