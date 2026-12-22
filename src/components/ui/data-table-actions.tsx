"use client";

import type * as React from "react";
import Link from "next/link";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type DataTableActionVariant =
  | "edit"
  | "delete"
  | "view"
  | "approve"
  | "reject"
  | "neutral"
  | "primary";

const VARIANT_CLASSES: Record<DataTableActionVariant, string> = {
  edit: "text-amber-600 hover:bg-amber-500/12 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300",
  delete:
    "text-rose-600 hover:bg-rose-500/12 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300",
  view: "text-sky-600 hover:bg-sky-500/12 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300",
  approve:
    "text-emerald-600 hover:bg-emerald-500/12 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300",
  reject:
    "text-rose-600 hover:bg-rose-500/12 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300",
  neutral: "text-muted-foreground hover:bg-muted hover:text-foreground",
  primary: "text-primary hover:bg-primary/12 hover:text-primary",
};

export interface DataTableActionButtonProps {
  icon: React.ReactNode;
  label: string;
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  variant?: DataTableActionVariant;
  disabled?: boolean;
  className?: string;
}

export function DataTableActionButton({
  icon,
  label,
  href,
  onClick,
  variant = "neutral",
  disabled = false,
  className,
}: DataTableActionButtonProps): React.JSX.Element {
  const triggerClassName = cn(
    "inline-flex size-9 items-center justify-center rounded-full transition-colors outline-none sm:size-8",
    "focus-visible:ring-3 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:opacity-40",
    VARIANT_CLASSES[variant],
    className
  );

  const renderElement =
    href && !disabled ? (
      <Link
        href={href}
        aria-label={label}
        onClick={(e) => {
          e.stopPropagation();
          onClick?.(e);
        }}
        className={triggerClassName}
      />
    ) : (
      <button
        type="button"
        disabled={disabled}
        aria-label={label}
        onClick={(e) => {
          e.stopPropagation();
          onClick?.(e);
        }}
        className={triggerClassName}
      />
    );

  return (
    <Tooltip>
      <TooltipTrigger disabled={disabled} render={renderElement}>
        {icon}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export interface DataTableTextActionButtonProps {
  icon?: React.ReactNode;
  label: string;
  tooltip?: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: DataTableActionVariant;
  disabled?: boolean;
  className?: string;
}

export function DataTableTextActionButton({
  icon,
  label,
  tooltip,
  onClick,
  variant = "neutral",
  disabled = false,
  className,
}: DataTableTextActionButtonProps): React.JSX.Element {
  const button = (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium transition-colors outline-none",
        "focus-visible:ring-3 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:opacity-40",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );

  if (!tooltip) {
    return button;
  }

  return (
    <Tooltip>
      <TooltipTrigger disabled={disabled} render={button} />
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}
