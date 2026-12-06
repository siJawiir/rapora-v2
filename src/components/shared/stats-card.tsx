import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type StatsTone = "primary" | "success" | "warning" | "muted";

interface StatsCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: StatsTone;
  className?: string;
}

export function StatsCard({
  label,
  value,
  hint,
  icon: Icon,
  className,
}: StatsCardProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-5",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-xs font-medium text-muted-foreground">
          {label}
        </p>
        <Icon className="size-4 shrink-0 text-muted-foreground" />
      </div>

      <p className="mt-3 text-2xl font-semibold tabular-nums tracking-[-0.025em] text-foreground">
        {value}
      </p>

      {hint && (
        <p className="mt-1 truncate text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
