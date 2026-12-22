"use client";

import { Check } from "lucide-react";
import { useMemo, useState } from "react";
import { Scrollable } from "@/components/ui/scrollable";
import { SearchInput } from "@/components/ui/search-input";
import { cn } from "@/lib/utils";

export interface ChecklistItem {
  id: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

interface MultiSelectChecklistProps {
  items: readonly ChecklistItem[];
  selectedIds: readonly string[];
  onChange: (nextIds: string[]) => void;
  searchPlaceholder?: string;
  emptyText?: string;
  maxHeightClass?: string;
  className?: string;
}

/** Searchable rounded multi-select checklist for students, classes, or objectives. */
export function MultiSelectChecklist({
  items,
  selectedIds,
  onChange,
  searchPlaceholder = "Cari item...",
  emptyText = "Tidak ada item yang cocok.",
  maxHeightClass = "max-h-72",
  className,
}: MultiSelectChecklistProps): React.JSX.Element {
  const [search, setSearch] = useState("");
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.description?.toLowerCase().includes(q) ?? false)
    );
  }, [items, search]);

  const toggle = (id: string): void => {
    if (selectedSet.has(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  return (
    <div className={cn("space-y-2.5", className)}>
      <SearchInput
        size="sm"
        value={search}
        onChange={setSearch}
        placeholder={searchPlaceholder}
        totalCount={selectedIds.length}
      />

      <div className="overflow-hidden rounded-3xl border border-border bg-card">
        <Scrollable className={maxHeightClass}>
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-muted-foreground">
              {emptyText}
            </p>
          ) : (
            <div className="divide-y divide-border/40">
              {filtered.map((item) => {
                const checked = selectedSet.has(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={item.disabled}
                    aria-pressed={checked}
                    onClick={() => {
                      toggle(item.id);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-3 rounded-none px-4 py-2.5 text-left transition-colors outline-none first:rounded-t-[23px] last:rounded-b-[23px] focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:ring-inset disabled:cursor-not-allowed disabled:opacity-50",
                      checked
                        ? "bg-primary/10 text-foreground"
                        : "hover:bg-muted/60"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                        checked
                          ? "border-primary-solid bg-primary-solid text-white"
                          : "border-border bg-card"
                      )}
                    >
                      {checked ? <Check className="size-3" /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-foreground">
                        {item.label}
                      </span>
                      {item.description ? (
                        <span className="block truncate text-[11px] text-muted-foreground">
                          {item.description}
                        </span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </Scrollable>
      </div>
    </div>
  );
}
