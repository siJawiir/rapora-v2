"use client";

import { useMemo, useState } from "react";
import type { TransferRowItem } from "@/features/graduation/types/graduation.types";
import {
  useClientPagination,
  type UseClientPaginationResult,
} from "@/hooks/use-client-pagination";

export type TransferDirectionFilter = "ALL" | "OUT" | "IN";

export interface TransferFilterCounts {
  all: number;
  out: number;
  in: number;
}

export interface UseTransfersWorkspaceReturn {
  directionFilter: TransferDirectionFilter;
  setDirectionFilter: (next: TransferDirectionFilter) => void;
  counts: TransferFilterCounts;
  pagination: UseClientPaginationResult<TransferRowItem>;
  transferOutOpen: boolean;
  setTransferOutOpen: (open: boolean) => void;
  transferInOpen: boolean;
  setTransferInOpen: (open: boolean) => void;
}

export function useTransfersWorkspace(
  transfers: TransferRowItem[]
): UseTransfersWorkspaceReturn {
  const [directionFilter, setDirectionFilterState] =
    useState<TransferDirectionFilter>("ALL");
  const [transferOutOpen, setTransferOutOpen] = useState(false);
  const [transferInOpen, setTransferInOpen] = useState(false);

  const counts = useMemo<TransferFilterCounts>(() => {
    let outCount = 0;
    let inCount = 0;
    for (const item of transfers) {
      if (item.direction === "OUT") {
        outCount += 1;
      } else {
        inCount += 1;
      }
    }
    return {
      all: transfers.length,
      out: outCount,
      in: inCount,
    };
  }, [transfers]);

  const filteredTransfers = useMemo<TransferRowItem[]>(() => {
    if (directionFilter === "ALL") return transfers;
    return transfers.filter((item) => item.direction === directionFilter);
  }, [transfers, directionFilter]);

  const pagination = useClientPagination(filteredTransfers, {
    defaultPageSize: 15,
    searchFilter: (item, q) =>
      item.studentName.toLowerCase().includes(q) ||
      (item.nis?.toLowerCase().includes(q) ?? false) ||
      item.otherSchool.toLowerCase().includes(q) ||
      (item.letterNumber?.toLowerCase().includes(q) ?? false),
  });

  function setDirectionFilter(next: TransferDirectionFilter): void {
    setDirectionFilterState(next);
    pagination.setPage(1);
  }

  return {
    directionFilter,
    setDirectionFilter,
    counts,
    pagination,
    transferOutOpen,
    setTransferOutOpen,
    transferInOpen,
    setTransferInOpen,
  };
}
