import { ArrowRight, BookOpenCheck, CalendarCheck2, FileCheck2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TeacherDashboardOverview } from "@/features/dashboard/repositories/teacher-dashboard.repository";

interface TeacherClassesCardProps {
  overview: TeacherDashboardOverview;
}

export function TeacherClassesCard({
  overview,
}: TeacherClassesCardProps): React.JSX.Element {
  const { homerooms, assignments } = overview;
  const visibleAssignments = assignments.slice(0, 6);

  return (
    <Card padding="none" className="min-w-0 rounded-[24px] sm:rounded-[28px]">
      <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5 sm:py-4">
        <CardTitle className="flex items-center gap-2">
          <BookOpenCheck className="size-4 shrink-0 text-primary" />
          <span>Kelas &amp; Mapel Saya</span>
        </CardTitle>
        <Link
          href="/app/teaching"
          className="shrink-0 text-xs font-semibold text-primary hover:underline"
        >
          Lihat Semua
        </Link>
      </CardHeader>

      <CardContent className="space-y-3.5 p-3.5 sm:space-y-4 sm:p-5">
        {homerooms.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground">
              Kelas Perwalian
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {homerooms.map((hr) => (
                <div
                  key={hr.id}
                  className="flex min-w-0 flex-col justify-between gap-3 rounded-3xl border border-primary/25 bg-primary/5 p-3.5 sm:p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      Wali Kelas {hr.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {hr.gradeLevelName} · {hr.studentCount} siswa
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      render={<Link href={`/app/attendance?classId=${hr.id}`} />}
                    >
                      <CalendarCheck2 />
                      <span>Absensi</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      render={<Link href={`/app/report-cards?classId=${hr.id}`} />}
                    >
                      <FileCheck2 />
                      <span>Rapor</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground">
            Mapel yang Diampu ({assignments.length})
          </p>

          {visibleAssignments.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
              Belum ada penugasan mengajar pada semester ini.
            </p>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {visibleAssignments.map((item) => (
                <Link
                  key={item.id}
                  href={`/app/assessments?assignmentId=${item.id}`}
                  className="flex min-w-0 items-center justify-between gap-2.5 rounded-3xl border border-border bg-card px-3.5 py-2.5 transition-colors hover:border-primary/40 hover:bg-muted/30 sm:px-4 sm:py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-foreground sm:text-sm">
                      {item.subjectName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground tabular-nums">
                      {item.classGroupName} · {item.studentCount} siswa · {item.assessmentCount} penilaian
                    </p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
