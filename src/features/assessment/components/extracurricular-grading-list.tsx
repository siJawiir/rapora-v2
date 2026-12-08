"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { InputOption } from "@/components/ui/input-option";
import type { ExtracurricularMemberRow } from "@/features/assessment/types/assessment.types";

interface ExtracurricularGradingListProps {
  members: ExtracurricularMemberRow[];
  draft: Partial<Record<string, { predicate: string; description: string }>>;
  canWrite: boolean;
  canManage: boolean;
  disabled: boolean;
  onChangeGrade: (
    memberId: string,
    field: "predicate" | "description",
    value: string
  ) => void;
  onRemoveMember: (member: ExtracurricularMemberRow) => void;
}

const PREDICATE_OPTIONS = [
  { value: "Sangat Baik", label: "Sangat Baik" },
  { value: "Baik", label: "Baik" },
  { value: "Cukup", label: "Cukup" },
  { value: "Kurang", label: "Kurang" },
];

export function ExtracurricularGradingList({
  members,
  draft,
  canWrite,
  canManage,
  disabled,
  onChangeGrade,
  onRemoveMember,
}: ExtracurricularGradingListProps): React.JSX.Element {
  return (
    <Card className="overflow-hidden">
      <CardContent className="divide-y divide-border/70 p-0">
        {members.map((m) => {
          const val = draft[m.memberId] ?? {
            predicate: m.predicate,
            description: m.description,
          };
          const subtitle = [m.classGroupName, `NIS ${m.nis ?? "-"}`]
            .filter(Boolean)
            .join(" · ");

          return (
            <div
              key={m.memberId}
              className="flex flex-col gap-2.5 px-3.5 py-3 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="min-w-0 lg:w-56">
                <p className="truncate text-sm font-medium text-foreground">
                  {m.fullName}
                </p>
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  {subtitle}
                </p>
              </div>

              <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
                <div className="w-full sm:w-40">
                  <InputOption
                    value={val.predicate}
                    disabled={!canWrite || disabled}
                    onValueChange={(next) => {
                      onChangeGrade(m.memberId, "predicate", next);
                    }}
                    options={PREDICATE_OPTIONS}
                    searchable={false}
                    placeholder="Predikat..."
                  />
                </div>
                <Input
                  value={val.description}
                  disabled={!canWrite || disabled}
                  onChange={(e) => {
                    onChangeGrade(m.memberId, "description", e.target.value);
                  }}
                  placeholder="Catatan perkembangan di ekstrakurikuler..."
                  className="h-10 flex-1 text-xs sm:h-9"
                />
                {canManage ? (
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    disabled={disabled}
                    aria-label={`Keluarkan ${m.fullName}`}
                    onClick={() => { onRemoveMember(m); }}
                    className="self-end sm:self-center"
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                ) : null}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
