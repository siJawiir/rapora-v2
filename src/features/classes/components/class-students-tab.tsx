"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { removeEnrollmentAction } from "@/features/classes/actions/class-group.actions";
import { ClassEnrollCard } from "@/features/classes/components/class-enroll-card";

interface EnrollmentRow {
  id: string;
  rollNumber: number | null;
  student: {
    id: string;
    fullName: string;
    nis: string | null;
    nisn: string | null;
    gender: "L" | "P";
  };
}

interface AvailableStudent {
  id: string;
  fullName: string;
  nisn: string | null;
  gender: "L" | "P";
}

interface ClassStudentsTabProps {
  classGroupId: string;
  enrollments: EnrollmentRow[];
  availableStudents: AvailableStudent[];
}

export function ClassStudentsTab({
  classGroupId,
  enrollments,
  availableStudents,
}: ClassStudentsTabProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [removeTarget, setRemoveTarget] = useState<EnrollmentRow | null>(null);

  function confirmRemove(): void {
    if (!removeTarget) return;
    startTransition(async () => {
      const res = await removeEnrollmentAction({
        enrollmentId: removeTarget.id,
        classGroupId,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Siswa dikeluarkan dari rombel.");
      setRemoveTarget(null);
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Daftar Anggota Rombel</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {enrollments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada siswa di rombel ini.
            </p>
          ) : (
            enrollments.map((en, idx) => (
              <div
                key={en.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border/70 px-3.5 py-2.5 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-6 text-xs font-semibold text-muted-foreground">
                    {en.rollNumber ?? idx + 1}.
                  </span>
                  <div className="min-w-0">
                    <Link
                      href={`/app/students/${en.student.id}`}
                      className="truncate font-semibold hover:text-primary hover:underline"
                    >
                      {en.student.fullName}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {en.student.gender === "L" ? "L" : "P"} · NISN{" "}
                      {en.student.nisn ?? "-"}
                    </p>
                  </div>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Keluarkan dari rombel"
                  disabled={isPending}
                  onClick={() => { setRemoveTarget(en); }}
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <ClassEnrollCard
        classGroupId={classGroupId}
        availableStudents={availableStudents}
      />

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
        title="Keluarkan Siswa dari Rombel?"
        description={
          removeTarget
            ? `${removeTarget.student.fullName} akan ditarik ke status withdrawn pada rombel ini.`
            : ""
        }
        confirmLabel="Keluarkan"
        isLoading={isPending}
        onConfirm={confirmRemove}
      />
    </div>
  );
}
