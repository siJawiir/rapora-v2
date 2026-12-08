import { CalendarCheck2, School, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { HomeroomClassCardItem } from "@/features/teaching/types/teaching.types";

interface HomeroomClassCardProps {
  item: HomeroomClassCardItem;
}

export function HomeroomClassCard({
  item,
}: HomeroomClassCardProps): React.JSX.Element {
  const attendanceDone =
    item.studentCount > 0 && item.todayRecordedCount >= item.studentCount;

  return (
    <Card className="transition-colors hover:border-primary/40">
      <CardContent className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-foreground">
                {item.name}
              </h3>
              <Badge variant="outline">
                {item.gradeLevelName} · Fase {item.phase}
              </Badge>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
              <Users className="size-3.5" />
              <span>
                {item.studentCount} siswa · {item.assignmentCount} mapel
              </span>
            </p>
          </div>

          <Badge variant={attendanceDone ? "success" : "warning"}>
            {attendanceDone ? "Absen Hari Ini ✓" : "Belum Diabsen"}
          </Badge>
        </div>

        {item.pendingLeaveCount > 0 && (
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
            {item.pendingLeaveCount} pengajuan izin menunggu persetujuan
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button
            size="sm"
            render={<Link href={`/app/attendance?classId=${item.id}`} />}
          >
            <CalendarCheck2 className="size-3.5" />
            <span>Isi Absensi</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            render={<Link href={`/app/classes/${item.id}`} />}
          >
            <School className="size-3.5" />
            <span>Kelola Rombel</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
