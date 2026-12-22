"use client";

import { cn } from "@/lib/utils";

export const PAUD_RATING_LEGEND = [
  { code: "BB", label: "Belum Berkembang" },
  { code: "MB", label: "Mulai Berkembang" },
  { code: "BSH", label: "Berkembang Sesuai Harapan" },
  { code: "BSB", label: "Berkembang Sangat Baik" },
] as const;

type PaudRatingCode = (typeof PAUD_RATING_LEGEND)[number]["code"];

const ACTIVE_TONE_CLASS: Record<PaudRatingCode, string> = {
  BB: "border-rose-500/70 bg-rose-600 text-white shadow-2xs dark:bg-rose-500",
  MB: "border-amber-500/70 bg-amber-500 text-white shadow-2xs dark:bg-amber-400 dark:text-slate-950",
  BSH: "border-primary-solid bg-primary-solid text-white shadow-2xs",
  BSB: "border-emerald-600/70 bg-emerald-600 text-white shadow-2xs dark:bg-emerald-500 dark:text-slate-950",
};

interface QualitativeRatingPillsProps {
  value: string | null;
  disabled?: boolean;
  size?: "sm" | "md";
  fullWidth?: boolean;
  onChange: (next: string | null) => void;
  className?: string;
}

export function QualitativeRatingPills({
  value,
  disabled = false,
  size = "md",
  fullWidth = false,
  onChange,
  className,
}: QualitativeRatingPillsProps): React.JSX.Element {
  return (
    <div
      className={cn(
        fullWidth ? "grid flex-1 grid-cols-4 gap-1.5 sm:flex sm:flex-none" : "flex items-center gap-1",
        className
      )}
    >
      {PAUD_RATING_LEGEND.map(({ code, label }) => {
        const active = value === code;
        return (
          <button
            key={code}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            title={`${code} — ${label}`}
            onClick={() => {
              onChange(active ? null : code);
            }}
            className={cn(
              "inline-flex cursor-pointer items-center justify-center rounded-full border font-semibold transition-all outline-none focus-visible:ring-3 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:opacity-50",
              size === "sm" ? "h-7 min-w-9 px-2 text-[11px]" : "h-9 min-w-11 px-3 text-xs sm:h-8",
              active
                ? ACTIVE_TONE_CLASS[code]
                : "border-border bg-muted/40 text-muted-foreground hover:border-foreground/30 hover:bg-muted hover:text-foreground"
            )}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
