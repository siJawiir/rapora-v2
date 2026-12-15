"use client";

import { PaginationBar } from "@/components/ui/pagination-bar";
import { ApplicantRow } from "@/features/admissions/components/applicant-row";
import { ApplicantVerifyDialog } from "@/features/admissions/components/applicant-verify-dialog";
import { ApplicantsFilterBar } from "@/features/admissions/components/applicants-filter-bar";
import { useApplicantsWorkspace } from "@/features/admissions/hooks/use-applicants-workspace";
import type {
  AdmissionPeriodItem,
  ApplicantRowItem,
} from "@/features/admissions/types/admission.types";

interface ApplicantsPanelProps {
  selectedPeriod: AdmissionPeriodItem | null;
  applicants: ApplicantRowItem[];
  canVerify: boolean;
}

export function ApplicantsPanel({
  selectedPeriod,
  applicants,
  canVerify,
}: ApplicantsPanelProps): React.JSX.Element {
  const {
    statusFilter,
    setStatusFilter,
    trackFilter,
    setTrackFilter,
    counts,
    pagination,
    inspectingApplicant,
    setInspectingApplicantId,
  } = useApplicantsWorkspace(applicants);

  if (!selectedPeriod) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Belum ada periode SPMB. Buat periode baru di tab &ldquo;Periode &amp; Jalur&rdquo; terlebih dahulu.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <ApplicantsFilterBar
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        trackFilter={trackFilter}
        onTrackFilterChange={setTrackFilter}
        counts={counts}
        tracks={selectedPeriod.tracks}
        search={pagination.search}
        onSearchChange={pagination.setSearch}
        totalItems={pagination.totalItems}
      />

      {pagination.paginatedItems.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          {applicants.length === 0
            ? "Belum ada pendaftar masuk pada periode ini."
            : "Tidak ada pendaftar yang sesuai dengan filter atau pencarian."}
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {pagination.paginatedItems.map((applicant) => (
            <ApplicantRow
              key={applicant.id}
              applicant={applicant}
              onInspect={setInspectingApplicantId}
            />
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

      <ApplicantVerifyDialog
        applicant={inspectingApplicant}
        canVerify={canVerify}
        onClose={() => {
          setInspectingApplicantId(null);
        }}
      />
    </div>
  );
}
