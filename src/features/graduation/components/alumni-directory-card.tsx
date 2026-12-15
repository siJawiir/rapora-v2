"use client";

import { GraduationCap, Pencil, Phone, School } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListSearchInput, PaginationBar } from "@/components/ui/pagination-bar";
import type { AlumniRowItem } from "@/features/graduation/types/graduation.types";
import type { UseClientPaginationResult } from "@/hooks/use-client-pagination";

interface AlumniDirectoryCardProps {
  pagination: UseClientPaginationResult<AlumniRowItem>;
  totalAlumniCount: number;
  canManage: boolean;
  onEditAlumni: (alumni: AlumniRowItem) => void;
}

export function AlumniDirectoryCard({
  pagination,
  totalAlumniCount,
  canManage,
  onEditAlumni,
}: AlumniDirectoryCardProps): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border/80 bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground sm:text-base">
            <GraduationCap className="size-4 text-primary" />
            <span>Direktori Alumni &amp; Tracer Study</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            {totalAlumniCount} siswa tercatat lulus dari sekolah ini
          </p>
        </div>

        <ListSearchInput
          value={pagination.search}
          onChange={pagination.setSearch}
          placeholder="Cari nama, NIS, atau sekolah lanjutan..."
          totalCount={pagination.totalItems}
        />
      </div>

      {pagination.paginatedItems.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          {totalAlumniCount === 0
            ? "Belum ada data alumni. Umumkan batch kelulusan agar alumni tercatat otomatis."
            : "Tidak ada alumni yang cocok dengan pencarian."}
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {pagination.paginatedItems.map((alum) => (
            <div
              key={alum.studentId}
              className="flex flex-col gap-2.5 px-3.5 py-3 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {alum.fullName}
                  </span>
                  {alum.graduationYear && (
                    <Badge variant="secondary" className="text-[10px]">
                      Lulus {alum.graduationYear}
                    </Badge>
                  )}
                  {alum.sklNumber && (
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {alum.sklNumber}
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                  <span className="tabular-nums">NIS {alum.nis ?? "—"}</span>
                  {(alum.activity ?? alum.institution) && (
                    <span className="inline-flex items-center gap-1 text-foreground/80">
                      <School className="size-3 text-primary" />
                      <span>
                        {[alum.activity, alum.institution].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  )}
                  {alum.contact && (
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Phone className="size-3" />
                      <span>{alum.contact}</span>
                    </span>
                  )}
                </div>
              </div>

              {canManage && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    onEditAlumni(alum);
                  }}
                  className="h-8 shrink-0 gap-1.5 self-start px-2.5 text-xs sm:self-center"
                >
                  <Pencil className="size-3.5" />
                  <span>Update Tracer</span>
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      <PaginationBar
        currentPage={pagination.page}
        pageSize={pagination.pageSize}
        totalItems={pagination.totalItems}
        totalPages={pagination.totalPages}
        onPageChange={pagination.setPage}
        onPageSizeChange={pagination.setPageSize}
      />
    </div>
  );
}
