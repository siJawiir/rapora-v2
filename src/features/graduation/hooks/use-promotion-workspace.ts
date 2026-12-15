"use client";

import { useMemo, useState } from "react";
import {
  finalizePromotionsAction,
  generatePromotionProposalsAction,
} from "@/features/graduation/actions/promotion.actions";
import {
  useGraduationAction,
  type UseGraduationActionReturn,
} from "@/features/graduation/hooks/use-graduation-action";
import type { PromotionRowItem } from "@/features/graduation/types/graduation.types";
import {
  useClientPagination,
  type UseClientPaginationResult,
} from "@/hooks/use-client-pagination";

export type PromotionFilter = "ALL" | "NEEDS_DISCUSSION" | "PENDING" | "FINALIZED";

export interface PromotionFilterCounts {
  all: number;
  needsDiscussion: number;
  pending: number;
  finalized: number;
}

export interface UsePromotionWorkspaceParams {
  academicYearId: string;
  selectedClassId: string | null;
  rows: PromotionRowItem[];
}

export interface UsePromotionWorkspaceReturn {
  filter: PromotionFilter;
  setFilter: (next: PromotionFilter) => void;
  counts: PromotionFilterCounts;
  pagination: UseClientPaginationResult<PromotionRowItem>;
  editingRow: PromotionRowItem | null;
  setEditingRow: (row: PromotionRowItem | null) => void;
  confirmFinalizeOpen: boolean;
  setConfirmFinalizeOpen: (open: boolean) => void;
  hasProposals: boolean;
  allFinalized: boolean;
  action: UseGraduationActionReturn;
  handleGenerate: () => void;
  handleFinalize: () => void;
}

export function usePromotionWorkspace({
  academicYearId,
  selectedClassId,
  rows,
}: UsePromotionWorkspaceParams): UsePromotionWorkspaceReturn {
  const action = useGraduationAction();
  const [filter, setFilterState] = useState<PromotionFilter>("ALL");
  const [editingRow, setEditingRow] = useState<PromotionRowItem | null>(null);
  const [confirmFinalizeOpen, setConfirmFinalizeOpen] = useState(false);

  const counts = useMemo<PromotionFilterCounts>(() => {
    let needsDiscussion = 0;
    let pending = 0;
    let finalized = 0;
    for (const row of rows) {
      if (row.needsDiscussion) needsDiscussion += 1;
      if (row.status === "FINALIZED") {
        finalized += 1;
      } else {
        pending += 1;
      }
    }
    return {
      all: rows.length,
      needsDiscussion,
      pending,
      finalized,
    };
  }, [rows]);

  const filteredRows = useMemo(() => {
    switch (filter) {
      case "NEEDS_DISCUSSION":
        return rows.filter((r) => r.needsDiscussion);
      case "PENDING":
        return rows.filter((r) => r.status !== "FINALIZED");
      case "FINALIZED":
        return rows.filter((r) => r.status === "FINALIZED");
      default:
        return rows;
    }
  }, [rows, filter]);

  const pagination = useClientPagination(filteredRows, {
    defaultPageSize: 15,
    searchFilter: (item, q) =>
      item.fullName.toLowerCase().includes(q) ||
      (item.nis?.toLowerCase().includes(q) ?? false) ||
      (item.nisn?.toLowerCase().includes(q) ?? false),
  });

  function setFilter(next: PromotionFilter): void {
    setFilterState(next);
    pagination.setPage(1);
  }

  const hasProposals = rows.some((r) => r.decisionId !== null);
  const allFinalized = rows.length > 0 && rows.every((r) => r.status === "FINALIZED");

  function handleGenerate(): void {
    if (!selectedClassId || !academicYearId) return;
    action.run(
      "generate",
      () =>
        generatePromotionProposalsAction({
          academicYearId,
          classGroupId: selectedClassId,
          minAttendancePercent: 85,
          maxBelowKktp: 2,
        }),
      {
        successMessage: (data) => `Berhasil memproses ${data.generated} usulan kenaikan kelas.`,
        errorFallback: "Gagal membuat usulan kenaikan.",
      }
    );
  }

  function handleFinalize(): void {
    if (!selectedClassId || !academicYearId) return;
    action.run(
      "finalize",
      () =>
        finalizePromotionsAction({
          academicYearId,
          classGroupId: selectedClassId,
        }),
      {
        successMessage: (data) =>
          `${data.finalizedCount} keputusan kenaikan kelas dikunci & disinkronkan ke Rapor.`,
        errorFallback: "Gagal memfinalisasi rapat kenaikan.",
        onSuccess: () => {
          setConfirmFinalizeOpen(false);
        },
      }
    );
  }

  return {
    filter,
    setFilter,
    counts,
    pagination,
    editingRow,
    setEditingRow,
    confirmFinalizeOpen,
    setConfirmFinalizeOpen,
    hasProposals,
    allFinalized,
    action,
    handleGenerate,
    handleFinalize,
  };
}
