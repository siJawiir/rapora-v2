"use client";

import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { assignHomeroomSubjectsAction } from "@/features/classes/actions/class-assignment.actions";
import {
  getDefaultHomeroomSubjectIds,
  type MasterSubjectOption,
} from "@/features/classes/utils/homeroom-helper";

interface HomeroomBulkCardProps {
  classGroupId: string;
  homeroomStaffName: string | null;
  subjects: MasterSubjectOption[];
}

export function HomeroomBulkCard({
  classGroupId,
  homeroomStaffName,
  subjects,
}: HomeroomBulkCardProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    getDefaultHomeroomSubjectIds(subjects)
  );

  function toggleSubject(subjectId: string): void {
    setSelectedIds((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId]
    );
  }

  function handleBulkAssign(): void {
    startTransition(async () => {
      const res = await assignHomeroomSubjectsAction({
        classGroupId,
        subjectIds: selectedIds,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(
        `${selectedIds.length} mapel ditugaskan ke wali kelas ${
          homeroomStaffName ?? ""
        }.`
      );
      router.refresh();
    });
  }

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="size-4 text-primary" />
              Penugasan Cepat Wali Kelas ({homeroomStaffName ?? "Belum diatur"})
            </CardTitle>
            <CardDescription>
              Centang mata pelajaran dari Master Mapel yang diampu langsung
              oleh Wali Kelas, lalu klik terapkan.
            </CardDescription>
          </div>
          <Badge variant="default">{selectedIds.length} Mapel Dipilih</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {subjects.map((sub) => {
            const checked = selectedIds.includes(sub.id);
            return (
              <label
                key={sub.id}
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors ${
                  checked ? "border-primary bg-card font-medium" : "bg-card/60"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => { toggleSubject(sub.id); }}
                  className="size-3.5"
                />
                <span className="truncate">{sub.name}</span>
              </label>
            );
          })}
        </div>

        <Button
          type="button"
          disabled={isPending || !homeroomStaffName || selectedIds.length === 0}
          onClick={handleBulkAssign}
        >
          <Sparkles className="size-4" />
          <span>
            {isPending
              ? "Menugaskan..."
              : `Tugaskan ${selectedIds.length} Mapel ke Wali Kelas`}
          </span>
        </Button>
      </CardContent>
    </Card>
  );
}
