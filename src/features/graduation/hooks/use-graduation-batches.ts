"use client";

import { useMemo, useState } from "react";
import { updateBatchStatusAction } from "@/features/graduation/actions/graduation.actions";
import {
  useGraduationAction,
  type UseGraduationActionReturn,
} from "@/features/graduation/hooks/use-graduation-action";
import type {
  AlumniRowItem,
  GraduateRowItem,
  GraduationBatchItem,
} from "@/features/graduation/types/graduation.types";
import {
  useClientPagination,
  type UseClientPaginationResult,
} from "@/hooks/use-client-pagination";

export type GraduationSubView = "batches" | "alumni";
export type CandidateResultFilter = "ALL" | "GRADUATED" | "OTHER";

export interface PendingBatchStatusAction {
  batchId: string;
  batchName: string;
  status: "FINALIZED" | "ANNOUNCED";
}

export interface UseGraduationBatchesParams {
  batches: GraduationBatchItem[];
  alumniRows: AlumniRowItem[];
}

export interface UseGraduationBatchesReturn {
  subView: GraduationSubView;
  setSubView: (view: GraduationSubView) => void;
  selectedBatchId: string;
  setSelectedBatchId: (id: string) => void;
  activeBatch: GraduationBatchItem | null;
  candidateFilter: CandidateResultFilter;
  setCandidateFilter: (next: CandidateResultFilter) => void;
  candidatePagination: UseClientPaginationResult<GraduateRowItem>;
  alumniPagination: UseClientPaginationResult<AlumniRowItem>;
  createBatchOpen: boolean;
  setCreateBatchOpen: (open: boolean) => void;
  editingGraduate: GraduateRowItem | null;
  setEditingGraduate: (item: GraduateRowItem | null) => void;
  editingAlumni: AlumniRowItem | null;
  setEditingAlumni: (item: AlumniRowItem | null) => void;
  pendingStatusAction: PendingBatchStatusAction | null;
  setPendingStatusAction: (next: PendingBatchStatusAction | null) => void;
  action: UseGraduationActionReturn;
  handleConfirmBatchStatus: () => void;
}

export function useGraduationBatches({
  batches,
  alumniRows,
}: UseGraduationBatchesParams): UseGraduationBatchesReturn {
  const action = useGraduationAction();
  const [subView, setSubView] = useState<GraduationSubView>("batches");
  const [selectedBatchId, setSelectedBatchIdState] = useState<string>(
    batches.at(0)?.id ?? ""
  );
  const [candidateFilter, setCandidateFilterState] =
    useState<CandidateResultFilter>("ALL");
  const [createBatchOpen, setCreateBatchOpen] = useState(false);
  const [editingGraduate, setEditingGraduate] = useState<GraduateRowItem | null>(
    null
  );
  const [editingAlumni, setEditingAlumni] = useState<AlumniRowItem | null>(null);
  const [pendingStatusAction, setPendingStatusAction] =
    useState<PendingBatchStatusAction | null>(null);

  const activeBatch = useMemo<GraduationBatchItem | null>(() => {
    const matched = batches.find((b) => b.id === selectedBatchId);
    if (matched) return matched;
    return batches.at(0) ?? null;
  }, [batches, selectedBatchId]);

  const filteredCandidates = useMemo<GraduateRowItem[]>(() => {
    const list = activeBatch?.graduates ?? [];
    if (candidateFilter === "GRADUATED") {
      return list.filter((g) => g.result === "GRADUATED");
    }
    if (candidateFilter === "OTHER") {
      return list.filter((g) => g.result !== "GRADUATED");
    }
    return list;
  }, [activeBatch, candidateFilter]);

  const candidatePagination = useClientPagination(filteredCandidates, {
    defaultPageSize: 15,
    searchFilter: (item, q) =>
      item.fullName.toLowerCase().includes(q) ||
      (item.nis?.toLowerCase().includes(q) ?? false) ||
      (item.className?.toLowerCase().includes(q) ?? false) ||
      (item.sklNumber?.toLowerCase().includes(q) ?? false),
  });

  const alumniPagination = useClientPagination(alumniRows, {
    defaultPageSize: 15,
    searchFilter: (item, q) =>
      item.fullName.toLowerCase().includes(q) ||
      (item.nis?.toLowerCase().includes(q) ?? false) ||
      (item.institution?.toLowerCase().includes(q) ?? false) ||
      (item.activity?.toLowerCase().includes(q) ?? false),
  });

  function setSelectedBatchId(id: string): void {
    setSelectedBatchIdState(id);
    candidatePagination.setPage(1);
  }

  function setCandidateFilter(next: CandidateResultFilter): void {
    setCandidateFilterState(next);
    candidatePagination.setPage(1);
  }

  function handleConfirmBatchStatus(): void {
    if (!pendingStatusAction) return;
    const { batchId, status } = pendingStatusAction;
    action.run(
      `batch-status-${status}`,
      () => updateBatchStatusAction({ batchId, status }),
      {
        successMessage:
          status === "ANNOUNCED"
            ? "Kelulusan resmi diumumkan & profil alumni terbentuk."
            : "Batch kelulusan berhasil difinalisasi.",
        errorFallback: "Gagal memperbarui status batch.",
        onSuccess: () => {
          setPendingStatusAction(null);
        },
      }
    );
  }

  return {
    subView,
    setSubView,
    selectedBatchId: activeBatch?.id ?? "",
    setSelectedBatchId,
    activeBatch,
    candidateFilter,
    setCandidateFilter,
    candidatePagination,
    alumniPagination,
    createBatchOpen,
    setCreateBatchOpen,
    editingGraduate,
    setEditingGraduate,
    editingAlumni,
    setEditingAlumni,
    pendingStatusAction,
    setPendingStatusAction,
    action,
    handleConfirmBatchStatus,
  };
}
