"use client";

import { UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListSearchInput, PaginationBar } from "@/components/ui/pagination-bar";
import { StatusBadge } from "@/components/ui/status-badge";
import type {
  AdmissionTrackItem,
  ApplicantRowItem,
} from "@/features/admissions/types/admission.types";
import { getApplicationStatusLabel } from "@/features/admissions/utils/admission-helpers";
import type { UseClientPaginationResult } from "@/hooks/use-client-pagination";

interface SelectionCandidatesCardProps {
  tracks: AdmissionTrackItem[];
  pagination: UseClientPaginationResult<ApplicantRowItem>;
  canManage: boolean;
  onConvert: (item: ApplicantRowItem) => void;
}

export function SelectionCandidatesCard({
  tracks,
  pagination,
  canManage,
  onConvert,
}: SelectionCandidatesCardProps): React.JSX.Element {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {tracks.map((t) => (
            <Badge key={t.id} variant="secondary" className="text-xs tabular-nums">
              {t.name}: {t.acceptedCount}/{t.quotaCount} kursi
            </Badge>
          ))}
        </div>
        <ListSearchInput
          value={pagination.search}
          onChange={pagination.setSearch}
          placeholder="Cari pendaftar lolos..."
          totalCount={pagination.totalItems}
        />
      </div>

      {pagination.paginatedItems.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          Belum ada hasil seleksi. Verifikasi berkas pendaftar lalu klik &ldquo;Jalankan Seleksi&rdquo;.
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {pagination.paginatedItems.map((item) => {
            const canConvert =
              canManage &&
              !item.convertedStudentId &&
              (item.status === "ACCEPTED" || item.status === "RE_REGISTERED");
            return (
              <div
                key={item.id}
                className="flex flex-col gap-2.5 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      #{item.rank ?? "—"}
                    </Badge>
                    <span className="truncate text-sm font-semibold">{item.fullName}</span>
                    <Badge variant="secondary" className="text-[10px]">
                      {item.trackName}
                    </Badge>
                    <StatusBadge
                      label={getApplicationStatusLabel(item.status)}
                      variant={item.status === "WAITLISTED" ? "warning" : "success"}
                      className="text-[11px]"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground tabular-nums">
                    {item.registrationNumber} · Usia 1 Jul: {item.ageLabel}
                    {item.distanceMeters !== null ? ` · Jarak ${item.distanceMeters} m` : ""}
                  </p>
                </div>

                {canConvert && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      onConvert(item);
                    }}
                    className="h-8 shrink-0 gap-1.5 self-start text-xs sm:self-center"
                  >
                    <UserCheck className="size-3.5" />
                    <span>Konversi ke Siswa</span>
                  </Button>
                )}
              </div>
            );
          })}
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
