"use client";

import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import { updateAdmissionPeriodStatusAction } from "@/features/admissions/actions/period.actions";
import { CreatePeriodDialog } from "@/features/admissions/components/create-period-dialog";
import { PeriodCard } from "@/features/admissions/components/period-card";
import { useAdmissionAction } from "@/features/admissions/hooks/use-admission-action";
import type {
  AdmissionPeriodItem,
  AdmissionSelectOption,
} from "@/features/admissions/types/admission.types";
import { getPeriodStatusLabel } from "@/features/admissions/utils/admission-helpers";
import type { EducationLevel } from "@/generated/prisma/client";

interface PeriodsPanelProps {
  schoolLevel: EducationLevel;
  academicYears: AdmissionSelectOption[];
  gradeLevels: AdmissionSelectOption[];
  periods: AdmissionPeriodItem[];
  canManage: boolean;
}

export function PeriodsPanel({
  schoolLevel,
  academicYears,
  gradeLevels,
  periods,
  canManage,
}: PeriodsPanelProps): React.JSX.Element {
  const { isPending, run } = useAdmissionAction();
  const [createOpen, setCreateOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    periodId: string;
    periodName: string;
    nextStatus: "OPEN" | "CLOSED" | "ANNOUNCED";
  } | null>(null);

  function handleConfirmStatus(): void {
    if (!confirmAction) return;
    run(
      `period-status-${confirmAction.periodId}`,
      () =>
        updateAdmissionPeriodStatusAction({
          periodId: confirmAction.periodId,
          status: confirmAction.nextStatus,
        }),
      {
        successMessage: `Status periode diubah menjadi ${getPeriodStatusLabel(confirmAction.nextStatus)}.`,
        errorFallback: "Gagal mengubah status periode.",
        onSuccess: () => {
          setConfirmAction(null);
        },
      }
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3.5">
        <div>
          <h3 className="text-sm font-bold text-foreground">Daftar Periode &amp; Jalur SPMB</h3>
          <p className="text-xs text-muted-foreground">
            Buka pendaftaran agar formulir publik di /spmb dapat diakses oleh orang tua.
          </p>
        </div>
        {canManage && (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setCreateOpen(true);
            }}
            className="gap-1.5 text-xs"
          >
            <CalendarPlus className="size-3.5" />
            <span>Buat Periode Baru</span>
          </Button>
        )}
      </div>

      {periods.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Belum ada periode SPMB dibuat. Klik &ldquo;Buat Periode Baru&rdquo; untuk memulai.
        </div>
      ) : (
        <div className="grid gap-3">
          {periods.map((period) => (
            <PeriodCard
              key={period.id}
              period={period}
              canManage={canManage}
              isPending={isPending}
              onRequestStatus={(periodId, periodName, nextStatus) => {
                setConfirmAction({ periodId, periodName, nextStatus });
              }}
            />
          ))}
        </div>
      )}

      <CreatePeriodDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        schoolLevel={schoolLevel}
        academicYears={academicYears}
        gradeLevels={gradeLevels}
      />

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null);
        }}
        title={`Ubah Status "${confirmAction?.periodName ?? ""}"?`}
        description={`Status periode akan diubah menjadi ${confirmAction ? getPeriodStatusLabel(confirmAction.nextStatus) : ""}.`}
        confirmLabel="Ya, Ubah Status"
        isLoading={isPending}
        onConfirm={handleConfirmStatus}
      />
    </div>
  );
}
