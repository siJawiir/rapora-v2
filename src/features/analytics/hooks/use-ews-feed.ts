"use client";

import { useMemo, useState } from "react";
import type { EwsInsightItem } from "@/features/analytics/types/analytics.types";
import {
  useClientPagination,
  type UseClientPaginationResult,
} from "@/hooks/use-client-pagination";

export type EwsFeedFilter = "ALL" | "HIGH" | "MEDIUM" | "OPEN" | "RESOLVED";

export interface EwsFilterCounts {
  all: number;
  high: number;
  medium: number;
  open: number;
  resolved: number;
}

export interface UseEwsFeedReturn {
  filter: EwsFeedFilter;
  setFilter: (next: EwsFeedFilter) => void;
  counts: EwsFilterCounts;
  pagination: UseClientPaginationResult<EwsInsightItem>;
  selectedInsight: EwsInsightItem | null;
  setSelectedInsightId: (id: string | null) => void;
}

export function useEwsFeed(insights: EwsInsightItem[]): UseEwsFeedReturn {
  const [filter, setFilterState] = useState<EwsFeedFilter>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const counts = useMemo<EwsFilterCounts>(() => {
    let high = 0;
    let medium = 0;
    let open = 0;
    let resolved = 0;
    for (const item of insights) {
      if (item.severity === "HIGH") high += 1;
      if (item.severity === "MEDIUM") medium += 1;
      if (item.status === "OPEN" || item.status === "ACKNOWLEDGED") open += 1;
      else resolved += 1;
    }
    return { all: insights.length, high, medium, open, resolved };
  }, [insights]);

  const filteredInsights = useMemo<EwsInsightItem[]>(() => {
    switch (filter) {
      case "HIGH":
        return insights.filter((i) => i.severity === "HIGH");
      case "MEDIUM":
        return insights.filter((i) => i.severity === "MEDIUM");
      case "OPEN":
        return insights.filter((i) => i.status === "OPEN" || i.status === "ACKNOWLEDGED");
      case "RESOLVED":
        return insights.filter((i) => i.status === "RESOLVED" || i.status === "DISMISSED");
      default:
        return insights;
    }
  }, [insights, filter]);

  const pagination = useClientPagination(filteredInsights, {
    defaultPageSize: 12,
    searchFilter: (item, q) =>
      item.studentName.toLowerCase().includes(q) ||
      item.className.toLowerCase().includes(q) ||
      item.explanation.toLowerCase().includes(q),
  });

  const selectedInsight = useMemo<EwsInsightItem | null>(
    () => insights.find((i) => i.id === selectedId) ?? null,
    [insights, selectedId]
  );

  function setFilter(next: EwsFeedFilter): void {
    setFilterState(next);
    pagination.setPage(1);
  }

  return {
    filter,
    setFilter,
    counts,
    pagination,
    selectedInsight,
    setSelectedInsightId: setSelectedId,
  };
}
