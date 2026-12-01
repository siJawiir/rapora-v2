"use client";

import { UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { enrollStudentsAction } from "@/features/classes/actions/class-group.actions";

interface AvailableStudent {
  id: string;
  fullName: string;
  nisn: string | null;
  gender: "L" | "P";
}

interface ClassEnrollCardProps {
  classGroupId: string;
  availableStudents: AvailableStudent[];
}

export function ClassEnrollCard({
  classGroupId,
  availableStudents,
}: ClassEnrollCardProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  function toggleStudent(studentId: string): void {
    setSelectedIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  }

  function handleEnroll(): void {
    startTransition(async () => {
      const res = await enrollStudentsAction({
        classGroupId,
        studentIds: selectedIds,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(`${selectedIds.length} siswa dimasukkan ke rombel.`);
      setSelectedIds([]);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Masukkan Siswa</CardTitle>
        <CardDescription>
          Pilih siswa aktif yang belum punya rombel di tahun ajaran ini.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {availableStudents.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Semua siswa aktif sudah ditempatkan di rombel.
          </p>
        ) : (
          <>
            <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
              {availableStudents.map((st) => {
                const checked = selectedIds.includes(st.id);
                return (
                  <label
                    key={st.id}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-xs ${
                      checked ? "border-primary bg-primary/5" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => { toggleStudent(st.id); }}
                    />
                    <span className="truncate font-medium">{st.fullName}</span>
                  </label>
                );
              })}
            </div>
            <Button
              type="button"
              className="w-full"
              disabled={isPending || selectedIds.length === 0}
              onClick={handleEnroll}
            >
              <UserPlus className="size-4" />
              <span>Masukkan {selectedIds.length} Siswa</span>
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
