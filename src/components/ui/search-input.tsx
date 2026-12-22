"use client";

import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  totalCount?: number;
  size?: "sm" | "md";
  ariaLabel?: string;
  className?: string;
  inputClassName?: string;
}

/** Unified full-radius capsule search field with clear button and optional total pill. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Cari data...",
  totalCount,
  size = "md",
  ariaLabel,
  className,
  inputClassName,
}: SearchInputProps): React.JSX.Element {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative min-w-0 flex-1">
        <Search
          className={cn(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground",
            size === "sm" ? "left-3 size-3.5" : "left-3.5 size-4"
          )}
        />
        <Input
          type="text"
          inputSize={size}
          value={value}
          aria-label={ariaLabel ?? placeholder}
          onChange={(e) => {
            onChange(e.target.value);
          }}
          placeholder={placeholder}
          className={cn(
            size === "sm" ? "pr-8 pl-8.5" : "pr-9 pl-10",
            inputClassName
          )}
        />
        {value.length > 0 ? (
          <button
            type="button"
            aria-label="Hapus pencarian"
            onClick={() => {
              onChange("");
            }}
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>

      {totalCount !== undefined ? (
        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-full border border-border bg-muted/40 px-3 font-semibold text-muted-foreground tabular-nums",
            size === "sm" ? "h-8 text-xs" : "h-10 text-xs"
          )}
        >
          Total: {totalCount}
        </span>
      ) : null}
    </div>
  );
}
