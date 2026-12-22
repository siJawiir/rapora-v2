"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  SegmentedControl,
  type SegmentedOption,
} from "@/components/ui/segmented-control";
import type { ThemePreference } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useTheme } from "@/providers/theme-provider";

const THEME_SEGMENT_OPTIONS: readonly SegmentedOption<ThemePreference>[] = [
  { value: "light", label: "Terang", icon: Sun },
  { value: "dark", label: "Gelap", icon: Moon },
  { value: "system", label: "Sistem", icon: Monitor },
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
      <SegmentedControl<ThemePreference>
        options={THEME_SEGMENT_OPTIONS}
        value={theme}
        onValueChange={setTheme}
        fullWidth
        size="sm"
        ariaLabel="Pilih tema tampilan"
        className={className}
      />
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
            size="icon-header"
            aria-label="Ubah tema terang atau gelap"
            title="Ubah tema"
            className={cn("bg-card text-foreground hover:text-primary", className)}
          />
        }
      >
        <ActiveIcon className="size-4" />
      </PopoverTrigger>

      <PopoverContent align="end" className="w-40 p-1.5">
        <div className="space-y-0.5">
          {THEME_SEGMENT_OPTIONS.map(({ value, label, icon: Icon }) => {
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
                  "flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/85 hover:bg-muted"
                )}
              >
                <span className="flex items-center gap-2">
                  {Icon ? <Icon className="size-3.5 shrink-0" /> : null}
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
