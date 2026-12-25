"use client";

import { CalendarRange } from "lucide-react";
import Link from "next/link";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { useAppAction } from "@/hooks/use-app-action";
import { cn } from "@/lib/utils";
import { useSchoolContext } from "@/providers/school-provider";
import { setActiveTermAction } from "@/server/context/period.actions";

export function PeriodSwitcher({
  className,
}: {
  className?: string;
}): React.JSX.Element {
  const { periods, activeTermId } = useSchoolContext();
  const switchMutation = useAppAction({
    action: setActiveTermAction,
    refreshRouter: true,
    successMessage: "Periode aktif diperbarui.",
  });

  if (periods.length === 0) {
    return (
      <div
        className={cn(
          "inline-flex h-9 items-center gap-2 rounded-full border border-dashed border-border bg-muted/40 px-3.5 text-xs text-muted-foreground",
          className
        )}
      >
        <CalendarRange className="size-3.5 shrink-0 text-primary" />
        <span>Belum ada periode</span>
        <Link
          href="/app/settings/academic-years"
          className="font-semibold text-primary hover:underline"
        >
          Atur
        </Link>
      </div>
    );
  }

  const selected =
    activeTermId ?? periods.find((p) => p.active)?.id ?? periods[0].id;

  const options: OptionItem[] = periods.map((period) => ({
    value: period.id,
    label: period.label,
    description: period.active ? "Semester aktif berjalan" : "Riwayat periode",
  }));

  function handleChange(termId: string): void {
    if (!termId || termId === selected) {
      return;
    }
    switchMutation.mutate({ termId });
  }

  return (
    <div className={cn("min-w-0 max-w-[180px] flex-1 sm:w-64 sm:max-w-none sm:flex-none", className)}>
      <InputOption
        value={selected}
        onValueChange={handleChange}
        options={options}
        loading={switchMutation.isPending}
        disabled={switchMutation.isPending}
        searchable={periods.length > 5}
        searchPlaceholder="Cari tahun ajaran..."
        placeholder="Pilih Tahun Ajaran..."
        leftIcon={<CalendarRange className="size-3.5 text-primary" />}
        size="sm"
        className="font-semibold shadow-2xs"
      />
    </div>
  );
}
