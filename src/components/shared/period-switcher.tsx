"use client";

import { CalendarRange } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface PeriodOption {
  id: string;
  label: string;
  active?: boolean;
}

const DEFAULT_PERIODS: PeriodOption[] = [
  { id: "2026-2027-ganjil", label: "2026/2027 · Ganjil", active: true },
  { id: "2026-2027-genap", label: "2026/2027 · Genap" },
  { id: "2025-2026-genap", label: "2025/2026 · Genap (Arsip)" },
];

export function PeriodSwitcher({
  periods = DEFAULT_PERIODS,
  className,
}: {
  periods?: PeriodOption[];
  className?: string;
}) {
  const [selected, setSelected] = useState(
    periods.find((p) => p.active)?.id ?? periods[0]?.id ?? ""
  );

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border bg-card px-2.5 py-1.5 text-xs font-medium shadow-2xs",
        className
      )}
    >
      <CalendarRange className="h-3.5 w-3.5 shrink-0 text-primary" />
      <select
        aria-label="Pilih Tahun Ajaran dan Semester Aktif"
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        className="bg-transparent text-xs font-medium outline-none cursor-pointer"
      >
        {periods.map((period) => (
          <option key={period.id} value={period.id} className="bg-card text-foreground">
            {period.label}
          </option>
        ))}
      </select>
    </div>
  );
}
