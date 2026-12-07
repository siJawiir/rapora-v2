"use client";

import { ArrowRight, BookOpenCheck, Pencil, Users } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ClassGroupCardItem } from "@/features/classes/schemas/class.schemas";
import { cn, getInitials } from "@/lib/utils";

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
  const ratio =
    cg.capacity && cg.capacity > 0
      ? Math.min(100, Math.round((cg.studentCount / cg.capacity) * 100))
      : null;
  const isOverCapacity =
    cg.capacity !== null && cg.studentCount > cg.capacity;
  const homeroomName = cg.homeroomStaff?.fullName ?? null;
  const needsSetup = !homeroomName || cg.assignmentCount === 0;

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-xs">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="outline">{cg.gradeLevel.name}</Badge>
              {needsSetup && <Badge variant="warning">Perlu Atur</Badge>}
            </div>
            <Link
              href={`/app/classes/${cg.id}`}
              className="block truncate text-[15px] font-semibold tracking-[-0.01em] text-foreground transition-colors hover:text-primary"
            >
              {cg.name}
            </Link>
          </div>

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
        </div>

        <div className="mt-3 flex items-center gap-2.5">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary">
            {homeroomName ? getInitials(homeroomName) : "?"}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Wali Kelas</p>
            <p
              className={cn(
                "truncate text-sm font-medium",
                homeroomName ? "text-foreground" : "text-amber-600 dark:text-amber-400"
              )}
            >
              {homeroomName ?? "Belum ditetapkan"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3.5 space-y-2.5 border-t border-border pt-3">
        {ratio !== null && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
              <span>Kapasitas</span>
              <span>
                {cg.studentCount}/{cg.capacity}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  isOverCapacity ? "bg-amber-500" : "bg-primary"
                )}
                style={{ width: `${ratio}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3 text-muted-foreground tabular-nums">
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <Users className="size-3.5 text-primary" />
              {cg.studentCount} siswa
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-foreground">
              <BookOpenCheck className="size-3.5 text-emerald-600" />
              {cg.assignmentCount} mapel
            </span>
          </div>

          <Link
            href={`/app/classes/${cg.id}`}
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            <span>{canManage ? "Kelola" : "Lihat"}</span>
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
