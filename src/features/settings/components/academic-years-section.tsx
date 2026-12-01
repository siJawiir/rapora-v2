"use client";

import { CalendarRange, CheckCircle2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { activateTermAction } from "@/features/settings/actions/academic-year.actions";
import { AcademicYearDialog } from "@/features/settings/components/academic-year-dialog";
import type { AcademicYearWithTerms } from "@/features/settings/repositories/settings.repository";

interface AcademicYearsSectionProps {
  years: AcademicYearWithTerms[];
}

export function AcademicYearsSection({
  years,
}: AcademicYearsSectionProps): React.JSX.Element {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activateTarget, setActivateTarget] = useState<{
    id: string;
    label: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function confirmActivate(): void {
    if (!activateTarget) return;
    startTransition(async () => {
      const res = await activateTermAction({ termId: activateTarget.id });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success("Semester aktif berhasil diubah.");
      setActivateTarget(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => { setDialogOpen(true); }}>
          <Plus className="size-4" />
          <span>Buat Tahun Ajaran Baru</span>
        </Button>
      </div>

      <div className="grid gap-4">
        {years.map((year) => (
          <Card key={year.id}>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
              <div className="flex items-center gap-2.5">
                <CalendarRange className="size-4 text-primary" />
                <CardTitle className="text-base">{year.name}</CardTitle>
                <Badge variant="outline">
                  {year.curriculumType.replace(/_/g, " ")}
                </Badge>
              </div>
              <StatusBadge
                status={year.status === "ACTIVE" ? "active" : "closed"}
                label={year.status}
              />
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {year.terms.map((term) => {
                const isActive = term.status === "ACTIVE";
                return (
                  <div
                    key={term.id}
                    className="flex items-center justify-between rounded-xl border border-border/70 px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-semibold">{term.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Status: {term.status}
                      </p>
                    </div>
                    {isActive ? (
                      <Badge variant="success" className="gap-1">
                        <CheckCircle2 className="size-3" />
                        <span>Aktif</span>
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() => { setActivateTarget({
                            id: term.id,
                            label: `${year.name} · ${term.name}`,
                          }); }
                        }
                      >
                        Aktifkan
                      </Button>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>

      <AcademicYearDialog open={dialogOpen} onOpenChange={setDialogOpen} />

      <ConfirmDialog
        open={Boolean(activateTarget)}
        onOpenChange={(open) => {
          if (!open) setActivateTarget(null);
        }}
        title="Aktifkan Semester Ini?"
        description={
          activateTarget
            ? `Semester aktif sekolah akan beralih ke ${activateTarget.label}.`
            : ""
        }
        confirmLabel="Aktifkan Sekarang"
        isLoading={isPending}
        onConfirm={confirmActivate}
      />
    </div>
  );
}
