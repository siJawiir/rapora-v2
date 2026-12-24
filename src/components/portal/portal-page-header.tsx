import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PortalPageHeaderProps {
  title: string;
  description?: string;
  badge?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function PortalPageHeader({
  title,
  description,
  badge,
  action,
  className,
}: PortalPageHeaderProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-lg font-bold tracking-[-0.02em] text-foreground sm:text-xl">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="max-w-3xl text-[13px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {action}
        </div>
      )}
    </div>
  );
}
