import type { LucideIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

interface InfoRowProps {
  icon?: LucideIcon;
  label: string;
  value: React.ReactNode;
  trailing?: React.ReactNode;
  className?: string;
}

export function InfoRow({
  icon: Icon,
  label,
  value,
  trailing,
  className,
}: InfoRowProps): React.JSX.Element {
  return (
    <div className={cn("flex items-center justify-between gap-2 text-xs", className)}>
      <div className="flex min-w-0 items-center gap-2">
        {Icon ? <Icon className="size-3.5 shrink-0 text-primary" /> : null}
        <div className="min-w-0">
          <span className="text-muted-foreground">{label}: </span>
          <span className="font-semibold text-foreground">{value}</span>
        </div>
      </div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  );
}
