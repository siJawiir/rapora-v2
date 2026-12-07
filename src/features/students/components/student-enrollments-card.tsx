"use client";

import { ChevronRight, School } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import { useClientPagination } from "@/hooks/use-client-pagination";
import { cn } from "@/lib/utils";

export interface StudentEnrollmentItem {
  id: string;
  status: string;
  rollNumber: number | null;
  academicYearName: string;
  classGroupId: string;
  classGroupName: string;
  gradeLevelName: string;
  phase: string;
}

interface StudentEnrollmentsCardProps {
  enrollments: StudentEnrollmentItem[];
}

export function StudentEnrollmentsCard({
  enrollments,
}: StudentEnrollmentsCardProps): React.JSX.Element {
  const { page, setPage, pageSize, setPageSize, paginatedItems, totalItems, totalPages } =
    useClientPagination(enrollments, { defaultPageSize: 5 });

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <School className="size-4 text-muted-foreground" />
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Riwayat Rombel
          </h2>
          <Badge variant="secondary" className="tabular-nums">
            {enrollments.length}
          </Badge>
        </div>
      </div>

      <div className="divide-y divide-border/70">
        {paginatedItems.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">
            Siswa ini belum ditempatkan di rombel mana pun.
          </p>
        ) : (
          paginatedItems.map((en) => (
            <Link
              key={en.id}
              href={`/app/classes/${en.classGroupId}`}
              className={cn(
                "group flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-muted/40",
                en.status === "ACTIVE" && "bg-primary/4"
              )}
            >
              <div className="min-w-0 space-y-0.5">
                <p className="truncate text-sm font-medium text-foreground transition-colors group-hover:text-primary">
                  {en.classGroupName} · {en.gradeLevelName} (Fase {en.phase})
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  TA {en.academicYearName}
                  {en.rollNumber ? ` · No. Absen ${en.rollNumber}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <StatusBadge status={en.status} />
                <ChevronRight className="size-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
              </div>
            </Link>
          ))
        )}
      </div>

      {enrollments.length > 5 && (
        <PaginationBar
          currentPage={page}
          pageSize={pageSize}
          totalItems={totalItems}
          totalPages={totalPages}
          pageSizeOptions={[5, 10, 20]}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}
    </section>
  );
}
