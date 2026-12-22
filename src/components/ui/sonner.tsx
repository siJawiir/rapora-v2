"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  X,
  XCircle,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { cn } from "@/lib/utils";

const ICON_BADGE_BASE =
  "flex size-8 shrink-0 items-center justify-center rounded-full ring-1";

export function Toaster({
  theme = "light",
  className,
  style,
  toastOptions,
  gap = 10,
  visibleToasts = 4,
  duration = 4200,
  offset = { top: 68, right: 20 },
  mobileOffset = { top: 64, right: 12, left: 12 },
  ...props
}: ToasterProps): React.JSX.Element {
  return (
    <Sonner
      theme={theme}
      gap={gap}
      visibleToasts={visibleToasts}
      duration={duration}
      offset={offset}
      mobileOffset={mobileOffset}
      className={cn("toaster rapora-toaster group", className)}
      style={
        {
          "--normal-bg": "transparent",
          "--normal-border": "transparent",
          ...style,
        } as React.CSSProperties
      }
      icons={{
        success: (
          <span
            className={cn(
              ICON_BADGE_BASE,
              "bg-emerald-500/15 text-emerald-600 ring-emerald-500/30 dark:bg-emerald-400/15 dark:text-emerald-300 dark:ring-emerald-400/30"
            )}
          >
            <CheckCircle2 className="size-[18px]" />
          </span>
        ),
        info: (
          <span
            className={cn(
              ICON_BADGE_BASE,
              "bg-sky-500/15 text-sky-600 ring-sky-500/30 dark:bg-sky-400/15 dark:text-sky-300 dark:ring-sky-400/30"
            )}
          >
            <Info className="size-[18px]" />
          </span>
        ),
        warning: (
          <span
            className={cn(
              ICON_BADGE_BASE,
              "bg-amber-500/15 text-amber-600 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/30"
            )}
          >
            <AlertTriangle className="size-[18px]" />
          </span>
        ),
        error: (
          <span
            className={cn(
              ICON_BADGE_BASE,
              "bg-rose-500/15 text-rose-600 ring-rose-500/30 dark:bg-rose-400/15 dark:text-rose-300 dark:ring-rose-400/30"
            )}
          >
            <XCircle className="size-[18px]" />
          </span>
        ),
        loading: (
          <span
            className={cn(
              ICON_BADGE_BASE,
              "bg-primary/15 text-primary ring-primary/25 dark:bg-primary/20 dark:ring-primary/35"
            )}
          >
            <Loader2 className="size-[18px] animate-spin" />
          </span>
        ),
        close: <X className="size-3.5" />,
      }}
      toastOptions={{
        unstyled: false,
        ...toastOptions,
        classNames: {
          ...toastOptions?.classNames,
          toast: cn("rapora-toast", toastOptions?.classNames?.toast),
          title: "rapora-toast-title",
          description: "rapora-toast-description",
          icon: "rapora-toast-icon",
          closeButton: "rapora-toast-close",
          actionButton: "rapora-toast-action",
          cancelButton: "rapora-toast-cancel",
        },
      }}
      {...props}
    />
  );
}
