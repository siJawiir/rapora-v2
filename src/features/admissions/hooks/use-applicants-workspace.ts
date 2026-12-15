"use client";

import { useMemo, useState } from "react";
import type { ApplicantRowItem } from "@/features/admissions/types/admission.types";
import {
  useClientPagination,
  type UseClientPaginationResult,
} from "@/hooks/use-client-pagination";

export type ApplicantStatusFilter =
  | "ALL"
  | "NEEDS_VERIFY"
  | "REVISION_NEEDED"
  | "VERIFIED"
  | "ACCEPTED"
  | "ENROLLED";

export interface ApplicantFilterCounts {
  all: number;
  needsVerify: number;
  revisionNeeded: number;
  verified: number;
  accepted: number;
  enrolled: number;
}

export interface UseApplicantsWorkspaceReturn {
  statusFilter: ApplicantStatusFilter;
  setStatusFilter: (next: ApplicantStatusFilter) => void;
  trackFilter: string;
  setTrackFilter: (trackId: string) => void;
  counts: ApplicantFilterCounts;
  pagination: UseClientPaginationResult<ApplicantRowItem>;
  inspectingApplicant: ApplicantRowItem | null;
  setInspectingApplicantId: (id: string | null) => void;
}

export function useApplicantsWorkspace(
  applicants: ApplicantRowItem[]
): UseApplicantsWorkspaceReturn {
  const [statusFilter, setStatusFilterState] =
    useState<ApplicantStatusFilter>("ALL");
  const [trackFilter, setTrackFilterState] = useState<string>("ALL");
  const [inspectingId, setInspectingId] = useState<string | null>(null);

  const counts = useMemo<ApplicantFilterCounts>(() => {
    let needsVerify = 0;
    let revisionNeeded = 0;
    let verified = 0;
    let accepted = 0;
    let enrolled = 0;

    for (const item of applicants) {
      if (item.status === "SUBMITTED" || item.status === "VERIFYING") {
        needsVerify += 1;
      } else if (item.status === "REVISION_NEEDED") {
        revisionNeeded += 1;
      } else if (item.status === "VERIFIED") {
        verified += 1;
      } else if (item.status === "ACCEPTED" || item.status === "RE_REGISTERED") {
        accepted += 1;
      } else if (item.status === "ENROLLED") {
        enrolled += 1;
      }
    }

    return {
      all: applicants.length,
      needsVerify,
      revisionNeeded,
      verified,
      accepted,
      enrolled,
    };
  }, [applicants]);

  const filteredApplicants = useMemo<ApplicantRowItem[]>(() => {
    return applicants.filter((item) => {
      if (trackFilter !== "ALL" && item.trackId !== trackFilter) {
        return false;
      }
      switch (statusFilter) {
        case "NEEDS_VERIFY":
          return item.status === "SUBMITTED" || item.status === "VERIFYING";
        case "REVISION_NEEDED":
          return item.status === "REVISION_NEEDED";
        case "VERIFIED":
          return item.status === "VERIFIED";
        case "ACCEPTED":
          return item.status === "ACCEPTED" || item.status === "RE_REGISTERED";
        case "ENROLLED":
          return item.status === "ENROLLED";
        default:
          return true;
      }
    });
  }, [applicants, statusFilter, trackFilter]);

  const pagination = useClientPagination(filteredApplicants, {
    defaultPageSize: 15,
    searchFilter: (item, q) =>
      item.fullName.toLowerCase().includes(q) ||
      item.registrationNumber.toLowerCase().includes(q) ||
      item.guardian.fullName.toLowerCase().includes(q) ||
      item.guardian.phone.toLowerCase().includes(q),
  });

  const inspectingApplicant = useMemo<ApplicantRowItem | null>(
    () => applicants.find((a) => a.id === inspectingId) ?? null,
    [applicants, inspectingId]
  );

  function setStatusFilter(next: ApplicantStatusFilter): void {
    setStatusFilterState(next);
    pagination.setPage(1);
  }

  function setTrackFilter(trackId: string): void {
    setTrackFilterState(trackId || "ALL");
    pagination.setPage(1);
  }

  return {
    statusFilter,
    setStatusFilter,
    trackFilter,
    setTrackFilter,
    counts,
    pagination,
    inspectingApplicant,
    setInspectingApplicantId: setInspectingId,
  };
}
