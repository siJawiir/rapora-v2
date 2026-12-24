"use client";

import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import {
  DEFAULT_PAGE_SIZE_OPTIONS,
  buildPageNumbers,
} from "@/lib/pagination";
import { cn } from "@/lib/utils";

export interface PaginationBarProps {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  className?: string;
}

export function PaginationBar({
  currentPage,
  pageSize,
  totalItems,
  totalPages,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onPageChange,
  onPageSizeChange,
  className,
}: PaginationBarProps): React.JSX.Element | null {
  if (totalItems === 0 && totalPages <= 1) {
    return null;
  }

  const safeTotalPages = Math.max(1, totalPages);
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const pages = buildPageNumbers(currentPage, safeTotalPages);
  const sizeOptions: OptionItem[] = pageSizeOptions.map((opt) => ({
    value: String(opt),
    label: `${opt} baris`,
  }));

  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-t border-border bg-muted/25 px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="tabular-nums">
          Menampilkan{" "}
          <strong className="font-semibold text-foreground">
            {startItem}–{endItem}
          </strong>{" "}
          dari{" "}
          <strong className="font-semibold text-foreground">{totalItems}</strong>{" "}
          data
        </span>
        {onPageSizeChange && (
          <div className="w-28">
            <InputOption
              size="sm"
              searchable={false}
              value={String(pageSize)}
              options={sizeOptions}
              className="h-8 text-xs"
              onValueChange={(val) => {
                const parsed = Number.parseInt(val, 10);
                if (!Number.isNaN(parsed)) {
                  onPageSizeChange(parsed);
                }
              }}
            />
          </div>
        )}
      </div>

      {safeTotalPages > 1 && (
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => {
              onPageChange(currentPage - 1);
            }}
            aria-label="Halaman sebelumnya"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 sm:size-8"
          >
            <ChevronLeft className="size-4" />
          </button>

          <span className="px-2 text-xs font-semibold text-muted-foreground tabular-nums sm:hidden">
            Hal {currentPage} / {safeTotalPages}
          </span>

          <div className="hidden items-center gap-1 sm:flex">
            {pages.map((p, idx) =>
              p === "ellipsis" ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="inline-flex size-8 items-center justify-center text-xs text-muted-foreground"
                >
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    onPageChange(p);
                  }}
                  className={cn(
                    "inline-flex size-8 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors",
                    p === currentPage
                      ? "bg-primary-solid text-white shadow-2xs"
                      : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {p}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            disabled={currentPage >= safeTotalPages}
            onClick={() => {
              onPageChange(currentPage + 1);
            }}
            aria-label="Halaman berikutnya"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40 sm:size-8"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export interface ListSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  totalCount?: number;
  className?: string;
}

export function ListSearchInput({
  value,
  onChange,
  placeholder = "Cari data...",
  totalCount,
  className,
}: ListSearchInputProps): React.JSX.Element {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative flex-1 sm:w-64 sm:flex-none">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
          }}
          placeholder={placeholder}
          className="h-9 w-full rounded-full border border-border bg-card pr-9 pl-9 text-[13px] text-foreground transition-colors outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-primary/20"
        />
        {value.length > 0 && (
          <button
            type="button"
            aria-label="Hapus pencarian"
            onClick={() => {
              onChange("");
            }}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
      {totalCount !== undefined && (
        <span className="inline-flex h-9 shrink-0 items-center rounded-full border border-border bg-muted/40 px-3 text-xs font-semibold text-muted-foreground tabular-nums">
          Total: {totalCount}
        </span>
      )}
    </div>
  );
}
