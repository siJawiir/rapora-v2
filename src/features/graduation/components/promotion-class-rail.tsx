"use client";

import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { InputOption, type OptionItem } from "@/components/ui/input-option";
import { Scrollable } from "@/components/ui/scrollable";
import type { ClassGroupOption } from "@/features/graduation/types/graduation.types";
import { cn } from "@/lib/utils";

interface PromotionClassRailProps {
  classes: ClassGroupOption[];
  selectedClassId: string | null;
  onSelectClass: (classId: string) => void;
}

export function PromotionClassRail({
  classes,
  selectedClassId,
  onSelectClass,
}: PromotionClassRailProps): React.JSX.Element {
  const mobileOptions: OptionItem[] = classes.map((cg) => ({
    value: cg.id,
    label: cg.name,
    description: `${cg.gradeLevelName} · ${cg.studentCount} siswa`,
  }));

  return (
    <div className="lg:sticky lg:top-20">
      <div className="lg:hidden">
        <InputOption
          value={selectedClassId ?? ""}
          options={mobileOptions}
          placeholder="Pilih rombel non-akhir..."
          searchPlaceholder="Cari nama rombel..."
          leftIcon={<Users className="size-4" />}
          onValueChange={(val) => {
            if (val) onSelectClass(val);
          }}
        />
      </div>

      <div className="hidden overflow-hidden rounded-xl border border-border bg-card lg:block">
        <div className="flex items-center justify-between border-b border-border/80 bg-muted/30 px-3.5 py-2.5">
          <span className="text-xs font-semibold text-foreground">Daftar Rombel</span>
          <Badge variant="secondary" className="text-[10px] tabular-nums">
            {classes.length}
          </Badge>
        </div>
        <Scrollable className="max-h-[calc(100vh-15rem)]">
          <div className="space-y-1 p-2">
            {classes.map((cg) => {
              const active = cg.id === selectedClassId;
              return (
                <button
                  key={cg.id}
                  type="button"
                  onClick={() => {
                    onSelectClass(cg.id);
                  }}
                  className={cn(
                    "w-full rounded-lg border px-3 py-2 text-left transition-all",
                    active
                      ? "border-primary/40 bg-primary/8 shadow-2xs"
                      : "border-transparent hover:border-border hover:bg-muted/50"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "truncate text-xs font-semibold",
                        active ? "text-primary" : "text-foreground"
                      )}
                    >
                      {cg.name}
                    </span>
                    <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
                      {cg.studentCount}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {cg.gradeLevelName}
                    {cg.homeroomStaffName ? ` · ${cg.homeroomStaffName}` : ""}
                  </p>
                </button>
              );
            })}
          </div>
        </Scrollable>
      </div>
    </div>
  );
}
