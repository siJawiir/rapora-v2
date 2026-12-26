import { ArrowRight, BookOpenCheck, ClipboardList, Target, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { TeachingAssignmentCardItem } from "@/features/teaching/types/teaching.types";

interface TeachingAssignmentCardProps {
  item: TeachingAssignmentCardItem;
  showTeacherName: boolean;
}

export function TeachingAssignmentCard({
  item,
  showTeacherName,
}: TeachingAssignmentCardProps): React.JSX.Element {
  const phaseLabel = item.phase === "FONDASI" ? "Fondasi" : item.phase;

  return (
    <Link href={`/app/teaching/${item.id}`} className="group block">
      <Card
        padding="none"
        className="h-full rounded-[24px] transition-all group-hover:border-primary/50 group-hover:shadow-sm sm:rounded-[28px]"
      >
        <CardContent className="flex h-full flex-col justify-between gap-3.5 p-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="outline">{item.classGroupName}</Badge>
              <Badge variant="default" className="text-[11px]">
                {item.subjectCode}
              </Badge>
              {item.objectiveCount === 0 && (
                <Badge variant="warning" className="ml-auto text-[10px]">
                  TP Kosong
                </Badge>
              )}
            </div>
            <h3 className="line-clamp-2 text-sm leading-snug font-semibold text-foreground group-hover:text-primary">
              {item.subjectName}
            </h3>
            <p className="text-xs text-muted-foreground">
              {item.gradeLevelName} · Fase {phaseLabel}
              {showTeacherName ? ` · ${item.staffName}` : ""}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-border/70 bg-muted/30 px-3 py-2 text-xs">
            <span className="flex items-center gap-1 text-muted-foreground tabular-nums">
              <Users className="size-3.5 shrink-0" />
              <span>{item.studentCount}</span>
            </span>
            <span className="flex items-center gap-1 text-muted-foreground tabular-nums">
              <Target className="size-3.5 shrink-0" />
              <span>{item.objectiveCount} TP</span>
            </span>
            <span className="flex items-center gap-1 text-muted-foreground tabular-nums">
              <ClipboardList className="size-3.5 shrink-0" />
              <span>{item.assessmentCount} Nilai</span>
            </span>
          </div>

          <div className="flex items-center justify-between text-xs font-medium text-primary">
            <span className="inline-flex items-center gap-1.5">
              <BookOpenCheck className="size-3.5" />
              <span>Buka Ruang Kelas</span>
            </span>
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
