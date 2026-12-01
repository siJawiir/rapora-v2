"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { ThemePreference } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useTheme } from "@/providers/theme-provider";

interface ThemeOption {
  value: ThemePreference;
  label: string;
  Icon: typeof Sun;
}

const THEME_OPTIONS: readonly ThemeOption[] = [
  { value: "light", label: "Terang", Icon: Sun },
  { value: "dark", label: "Gelap", Icon: Moon },
  { value: "system", label: "Sistem", Icon: Monitor },
];

interface ThemeToggleProps {
  variant?: "icon" | "segmented";
  className?: string;
}

export function ThemeToggle({
  variant = "icon",
  className,
}: ThemeToggleProps): React.JSX.Element {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  if (variant === "segmented") {
    return (
      <div
        role="group"
        aria-label="Pilih tema tampilan"
        className={cn(
          "grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-800/80",
          className
        )}
      >
        {THEME_OPTIONS.map(({ value, label, Icon }) => {
          const active = theme === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => {
                setTheme(value);
              }}
              aria-pressed={active}
              className={cn(
                "flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "bg-white text-primary shadow-2xs dark:bg-slate-900 dark:text-primary"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const ActiveIcon = resolvedTheme === "dark" ? Moon : Sun;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Ubah tema terang atau gelap"
            title="Ubah tema"
            className={cn(
              "size-9 rounded-lg border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-primary dark:border-slate-700/80 dark:bg-card dark:text-slate-200 dark:hover:bg-slate-800",
              className
            )}
          />
        }
      >
        <ActiveIcon className="size-4" />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-40 border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-popover"
      >
        <div className="space-y-0.5">
          {THEME_OPTIONS.map(({ value, label, Icon }) => {
            const active = theme === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setTheme(value);
                  setOpen(false);
                }}
                className={cn(
                  "flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-primary/10 text-primary dark:bg-primary/15"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="size-3.5 shrink-0" />
                  <span>{label}</span>
                </span>
                {active ? <Check className="size-3.5 shrink-0" /> : null}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
