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

function formatPhaseLabel(phase: string): string {
  return phase === "FONDASI" ? "Fondasi" : phase;
}

function buildTeacherSummary(detail: TeachingAssignmentDetailData): string {
  const homeroom = detail.classGroup.homeroomStaffName;
  if (homeroom && homeroom === detail.staffName) {
    return `Pengampu & Wali: ${detail.staffName}`;
  }
  if (homeroom) {
    return `Pengampu: ${detail.staffName} · Wali: ${homeroom}`;
  }
  return `Pengampu: ${detail.staffName}`;
}

export function TeachingDetailHeader({
  detail,
}: TeachingDetailHeaderProps): React.JSX.Element {
  const stats = [
    { label: "Siswa", value: detail.students.length },
    { label: "TP/KD", value: detail.objectives.length },
    { label: "Asesmen", value: detail.assessments.length },
    {
      label: "Hadir",
      value:
        detail.overallAttendanceRate === null
          ? "—"
          : `${detail.overallAttendanceRate}%`,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 px-2.5 text-muted-foreground hover:text-foreground"
          render={<Link href="/app/teaching" />}
        >
          <ArrowLeft />
          <span className="sm:hidden">Kembali</span>
          <span className="hidden sm:inline">Kembali ke Kelas Saya</span>
        </Button>

        <Button
          size="sm"
          variant="outline"
          render={
            <Link href={`/app/attendance?classId=${detail.classGroup.id}`} />
          }
        >
          <CalendarCheck2 />
          <span className="sm:hidden">Absensi</span>
          <span className="hidden sm:inline">
            Absensi Kelas {detail.classGroup.name}
          </span>
        </Button>
      </div>

      <Card padding="none" className="rounded-[24px] sm:rounded-[28px]">
        <CardContent className="space-y-3 p-3.5 sm:p-5">
          <div className="space-y-2">
            <h1 className="text-base leading-snug font-bold tracking-[-0.015em] text-foreground sm:text-lg">
              {detail.subject.name}
            </h1>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="default">{detail.classGroup.name}</Badge>
              <Badge variant="outline">{detail.subject.code}</Badge>
              <Badge variant="secondary">
                Fase {formatPhaseLabel(detail.classGroup.phase)}
              </Badge>
              <Badge variant="outline" className="hidden sm:ml-auto sm:inline-flex">
                {getCurriculumLabel(detail.curriculumType)} ·{" "}
                {detail.academicYearName}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {buildTeacherSummary(detail)}
              <span className="sm:hidden"> · {detail.academicYearName}</span>
            </p>
          </div>

          <div className="grid grid-cols-4 gap-1.5 border-t border-border pt-3 sm:gap-2.5">
            {stats.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl bg-muted/45 px-2 py-1.5 text-center sm:flex sm:items-center sm:justify-between sm:px-3.5 sm:py-2 sm:text-left"
              >
                <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">
                  {item.label}
                </p>
                <p className="text-sm font-bold text-foreground tabular-nums sm:text-base">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
