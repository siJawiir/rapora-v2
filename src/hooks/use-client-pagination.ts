"use client";

import { useMemo, useState } from "react";
import { DEFAULT_PAGE_SIZE, paginateItems } from "@/lib/pagination";

export interface UseClientPaginationOptions<T> {
  defaultPageSize?: number;
  searchFilter?: (item: T, query: string) => boolean;
}

export interface UseClientPaginationResult<T> {
  search: string;
  setSearch: (value: string) => void;
  page: number;
  setPage: (nextPage: number) => void;
  pageSize: number;
  setPageSize: (nextSize: number) => void;
  paginatedItems: T[];
  totalItems: number;
  totalPages: number;
  startItem: number;
  endItem: number;
}

export function useClientPagination<T>(
  items: readonly T[],
  options?: UseClientPaginationOptions<T>
): UseClientPaginationResult<T> {
  const initialPageSize = options?.defaultPageSize ?? DEFAULT_PAGE_SIZE;
  const searchFilter = options?.searchFilter;

  const [search, setSearchState] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q || !searchFilter) {
      return items;
    }
    return items.filter((item) => searchFilter(item, q));
  }, [items, search, searchFilter]);

  const paginated = useMemo(
    () => paginateItems(filteredItems, page, pageSize),
    [filteredItems, page, pageSize]
  );

  function setSearch(value: string): void {
    setSearchState(value);
    setPage(1);
  }

  function setPageSize(nextSize: number): void {
    setPageSizeState(nextSize);
    setPage(1);
  }

  return {
    search,
    setSearch,
    page: paginated.page,
    setPage,
    pageSize: paginated.pageSize,
    setPageSize,
    paginatedItems: paginated.items,
    totalItems: paginated.totalItems,
    totalPages: paginated.totalPages,
    startItem: paginated.startItem,
    endItem: paginated.endItem,
  };
}
