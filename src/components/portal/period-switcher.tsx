"use client";

import { CalendarRange } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { cn } from "@/lib/utils";
import { useSchoolContext } from "@/providers/school-provider";
import { setActiveTermAction } from "@/server/context/period.actions";

export function PeriodSwitcher({
  className,
}: {
  className?: string;
}): React.JSX.Element {
  const router = useRouter();
  const { periods, activeTermId } = useSchoolContext();
  const [isPending, startTransition] = useTransition();

  if (periods.length === 0) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400",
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
    startTransition(async () => {
      const res = await setActiveTermAction({ termId });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Periode aktif diperbarui.");
      router.refresh();
    });
  }

  return (
    <div className={cn("w-52 sm:w-64", className)}>
      <InputOption
        value={selected}
        onValueChange={handleChange}
        options={options}
        loading={isPending}
        disabled={isPending}
        searchable={periods.length > 5}
        searchPlaceholder="Cari tahun ajaran..."
        placeholder="Pilih Tahun Ajaran..."
        leftIcon={<CalendarRange className="size-3.5 text-primary" />}
        size="sm"
        className="rounded-lg border-slate-200 bg-white text-xs font-semibold shadow-2xs dark:border-slate-800 dark:bg-card"
      />
    </div>
  );
}
