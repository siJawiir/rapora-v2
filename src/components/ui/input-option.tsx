"use client";

import * as React from "react";
import { Check, ChevronDown, Loader2, Search, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Scrollable } from "@/components/ui/scrollable";
import { cn } from "@/lib/utils";

export interface OptionItem {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface InputOptionProps {
  value?: string;
  onValueChange?: (value: string) => void;
  options: OptionItem[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  loading?: boolean;
  loadingText?: string;
  disabled?: boolean;
  clearable?: boolean;
  searchable?: boolean;
  leftIcon?: React.ReactNode;
  variant?: "default" | "pill";
  size?: "sm" | "md" | "lg";
  className?: string;
  id?: string;
  name?: string;
  invalid?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<InputOptionProps["size"]>, string> = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
};

interface InputOptionDropdownProps {
  options: OptionItem[];
  value?: string;
  search: string;
  onSearchChange: (val: string) => void;
  showSearch: boolean;
  searchPlaceholder: string;
  emptyText: string;
  loading: boolean;
  loadingText: string;
  onSelect: (val: string) => void;
}

function InputOptionDropdown({
  options,
  value,
  search,
  onSearchChange,
  showSearch,
  searchPlaceholder,
  emptyText,
  loading,
  loadingText,
  onSelect,
}: InputOptionDropdownProps): React.JSX.Element {
  const normalizedQuery = search.trim().toLowerCase();
  const filtered = normalizedQuery
    ? options.filter(
        (opt) =>
          opt.label.toLowerCase().includes(normalizedQuery) ||
          (opt.description?.toLowerCase().includes(normalizedQuery) ?? false) ||
          opt.value.toLowerCase().includes(normalizedQuery)
      )
    : options;

  let listContent: React.ReactNode;
  if (loading) {
    listContent = (
      <div className="flex items-center justify-center gap-2 px-3 py-6 text-xs text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin text-primary" />
        <span>{loadingText}</span>
      </div>
    );
  } else if (filtered.length === 0) {
    listContent = (
      <div className="px-3 py-6 text-center text-xs text-muted-foreground">
        {emptyText}
      </div>
    );
  } else {
    listContent = (
      <div className="divide-y divide-border/40" role="listbox">
        {filtered.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={opt.disabled}
              role="option"
              aria-selected={isSelected}
              onClick={() => {
                if (!opt.disabled) onSelect(opt.value);
              }}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-none px-4 py-2.5 text-left text-[13px] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:ring-inset",
                !showSearch && "first:rounded-t-[23px]",
                "last:rounded-b-[23px]",
                opt.disabled
                  ? "cursor-not-allowed opacity-45"
                  : "cursor-pointer hover:bg-muted/70",
                isSelected &&
                  "bg-primary/10 font-semibold text-primary hover:bg-primary/15"
              )}
            >
              {opt.icon && (
                <span className="shrink-0 text-current">{opt.icon}</span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{opt.label}</span>
                {opt.description && (
                  <span className="block truncate text-[11px] font-normal text-muted-foreground">
                    {opt.description}
                  </span>
                )}
              </span>
              <Check
                className={cn(
                  "size-3.5 shrink-0 text-primary transition-opacity",
                  isSelected ? "opacity-100" : "opacity-0"
                )}
              />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {showSearch && (
        <div className="border-b border-border/70 px-3 py-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                onSearchChange(e.target.value);
              }}
              placeholder={searchPlaceholder}
              className="h-8 w-full rounded-full border border-border bg-muted/40 pr-8 pl-8.5 text-[13px] text-foreground outline-none placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:ring-3 focus:ring-primary/20"
            />
            {search.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange("");
                }}
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            )}
          </div>
        </div>
      )}

      <Scrollable className="max-h-60">{listContent}</Scrollable>
    </div>
  );
}

export function InputOption({
  value,
  onValueChange,
  options,
  placeholder = "Pilih opsi...",
  searchPlaceholder = "Cari opsi...",
  emptyText = "Opsi tidak ditemukan.",
  loading = false,
  loadingText = "Memuat data...",
  disabled = false,
  clearable = false,
  searchable,
  leftIcon,
  variant: _variant = "pill",
  size = "md",
  className,
  id,
  name,
  invalid,
}: InputOptionProps): React.JSX.Element {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const selectedOption = options.find((opt) => opt.value === value);
  const showSearch = searchable ?? options.length > 5;
  const hasValue = value !== undefined && value !== "";

  const handleOpenChange = (nextOpen: boolean): void => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setSearch("");
    }
  };

  const handleSelect = (nextValue: string): void => {
    onValueChange?.(nextValue);
    setOpen(false);
    setSearch("");
  };

  const handleClear = (e: React.MouseEvent<HTMLSpanElement>): void => {
    e.stopPropagation();
    onValueChange?.("");
  };

  return (
    <div className="relative w-full">
      {name && <input type="hidden" name={name} value={value ?? ""} />}
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          disabled={disabled}
          render={
            <button
              id={id}
              type="button"
              disabled={disabled}
              data-invalid={invalid ? "true" : undefined}
              data-open={open || undefined}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-full border border-border bg-card font-normal text-foreground transition-colors outline-none select-none",
                "hover:border-border/80 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20",
                "data-[open]:border-primary data-[open]:ring-3 data-[open]:ring-primary/20",
                "data-[invalid=true]:border-destructive data-[invalid=true]:ring-3 data-[invalid=true]:ring-destructive/20",
                "disabled:cursor-not-allowed disabled:bg-muted/60 disabled:opacity-60",
                SIZE_CLASSES[size],
                className
              )}
            />
          }
        >
          <span className="flex min-w-0 flex-1 items-center gap-2 text-left">
            {leftIcon && (
              <span className="shrink-0 text-muted-foreground">{leftIcon}</span>
            )}
            {selectedOption ? (
              <span className="flex min-w-0 items-center gap-1.5 truncate font-medium text-foreground">
                {selectedOption.icon && (
                  <span className="shrink-0">{selectedOption.icon}</span>
                )}
                <span className="truncate">{selectedOption.label}</span>
              </span>
            ) : (
              <span className="truncate text-muted-foreground">{placeholder}</span>
            )}
          </span>
          <span className="flex shrink-0 items-center gap-1">
            {clearable && hasValue && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                aria-label="Hapus pilihan"
                onClick={handleClear}
                className="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </span>
            )}
            <ChevronDown
              className={cn(
                "text-muted-foreground transition-transform duration-150",
                size === "sm" ? "size-3.5" : "size-4",
                open && "rotate-180 text-primary"
              )}
            />
          </span>
        </PopoverTrigger>

        <PopoverContent
          className="w-(--anchor-width) max-w-[calc(100vw-2rem)] min-w-[min(220px,calc(100vw-2rem))] overflow-hidden p-0"
          align="start"
        >
          <InputOptionDropdown
            options={options}
            value={value}
            search={search}
            onSearchChange={setSearch}
            showSearch={showSearch}
            searchPlaceholder={searchPlaceholder}
            emptyText={emptyText}
            loading={loading}
            loadingText={loadingText}
            onSelect={handleSelect}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}

export { InputOption as CommandSelect };
