import type { LucideIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title?: string;
  subtitle?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  variant?: "default" | "muted" | "highlight";
  className?: string;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<SectionCardProps["variant"]>, string> = {
  default: "border-border bg-card shadow-2xs",
  muted: "border-border/80 bg-muted/30",
  highlight: "border-primary/25 bg-primary/5",
};

export function SectionCard({
  title,
  subtitle,
  icon: Icon,
  action,
  variant = "default",
  className,
  children,
}: SectionCardProps): React.JSX.Element {
  return (
    <section
      className={cn(
        "space-y-3 rounded-[28px] border p-4 sm:p-5",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {title || action ? (
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            {title ? (
              <h3 className="flex items-center gap-2 text-xs font-bold tracking-wide text-foreground uppercase">
                {Icon ? (
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon className="size-3.5" />
                  </span>
                ) : null}
                <span className="truncate">{title}</span>
              </h3>
            ) : null}
            {subtitle ? (
              <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
