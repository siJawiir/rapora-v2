"use client";

import { Award, Megaphone, Sparkles } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/portal/confirm-dialog";
import { Button } from "@/components/ui/button";
import { updateAdmissionPeriodStatusAction } from "@/features/admissions/actions/period.actions";
import { runAutoSelectionAction } from "@/features/admissions/actions/selection.actions";
import { ConvertApplicantDialog } from "@/features/admissions/components/convert-applicant-dialog";
import { SelectionCandidatesCard } from "@/features/admissions/components/selection-candidates-card";
import { useAdmissionAction } from "@/features/admissions/hooks/use-admission-action";
import type {
  AdmissionPeriodItem,
  AdmissionSelectOption,
  ApplicantRowItem,
} from "@/features/admissions/types/admission.types";
import { useClientPagination } from "@/hooks/use-client-pagination";

interface SelectionPanelProps {
  selectedPeriod: AdmissionPeriodItem | null;
  applicants: ApplicantRowItem[];
  activeClasses: AdmissionSelectOption[];
  canManage: boolean;
}

export function SelectionPanel({
  selectedPeriod,
  applicants,
  activeClasses,
  canManage,
}: SelectionPanelProps): React.JSX.Element {
  const { isKeyPending, run } = useAdmissionAction();
  const [confirmSelectionOpen, setConfirmSelectionOpen] = useState(false);
  const [confirmAnnounceOpen, setConfirmAnnounceOpen] = useState(false);
  const [convertingApplicant, setConvertingApplicant] =
    useState<ApplicantRowItem | null>(null);

  const selectionPool = applicants.filter(
    (a) =>
      a.status === "ACCEPTED" ||
      a.status === "RE_REGISTERED" ||
      a.status === "WAITLISTED" ||
      a.status === "ENROLLED"
  );

  const pagination = useClientPagination(selectionPool, {
    defaultPageSize: 15,
    searchFilter: (item, q) =>
      item.fullName.toLowerCase().includes(q) ||
      item.registrationNumber.toLowerCase().includes(q) ||
      item.trackName.toLowerCase().includes(q),
  });

  if (!selectedPeriod) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Pilih atau buat periode SPMB terlebih dahulu.
      </div>
    );
  }

  function handleRunSelection(): void {
    if (!selectedPeriod) return;
    run("run-selection", () => runAutoSelectionAction({ periodId: selectedPeriod.id }), {
      successMessage: (data) =>
        `Seleksi selesai! ${data.acceptedCount} diterima & ${data.waitlistedCount} cadangan.`,
      errorFallback: "Gagal menjalankan seleksi otomatis.",
      onSuccess: () => {
        setConfirmSelectionOpen(false);
      },
    });
  }

  function handleAnnounce(): void {
    if (!selectedPeriod) return;
    run(
      "announce-period",
      () => updateAdmissionPeriodStatusAction({ periodId: selectedPeriod.id, status: "ANNOUNCED" }),
      {
        successMessage: "Hasil SPMB resmi diumumkan di portal publik!",
        errorFallback: "Gagal mengumumkan hasil SPMB.",
        onSuccess: () => {
          setConfirmAnnounceOpen(false);
        },
      }
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Award className="size-4 text-primary" />
            <span>Seleksi Otomatis &amp; Konversi ke Siswa</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            {selectedPeriod.verifiedApplications} pendaftar terverifikasi siap diperingkat sesuai
            kuota jalur.
          </p>
        </div>

        {canManage && (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={selectedPeriod.verifiedApplications === 0 || isKeyPending("run-selection")}
              onClick={() => {
                setConfirmSelectionOpen(true);
              }}
              className="gap-1.5 text-xs"
            >
              <Sparkles className="size-3.5" />
              <span>Jalankan Seleksi</span>
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={selectedPeriod.status === "ANNOUNCED" || isKeyPending("announce-period")}
              onClick={() => {
                setConfirmAnnounceOpen(true);
              }}
              className="gap-1.5 text-xs"
            >
              <Megaphone className="size-3.5" />
              <span>Umumkan Hasil</span>
            </Button>
          </div>
        )}
      </div>

      <SelectionCandidatesCard
        tracks={selectedPeriod.tracks}
        pagination={pagination}
        canManage={canManage}
        onConvert={setConvertingApplicant}
      />

      <ConvertApplicantDialog
        applicant={convertingApplicant}
        activeClasses={activeClasses}
        onClose={() => {
          setConvertingApplicant(null);
        }}
      />

      <ConfirmDialog
        open={confirmSelectionOpen}
        onOpenChange={setConfirmSelectionOpen}
        title="Jalankan Seleksi Otomatis?"
        description="Sistem akan memeringkat seluruh pendaftar berstatus Terverifikasi per jalur sesuai kuota dan jarak/usia/skor."
        confirmLabel="Ya, Jalankan"
        isLoading={isKeyPending("run-selection")}
        onConfirm={handleRunSelection}
      />

      <ConfirmDialog
        open={confirmAnnounceOpen}
        onOpenChange={setConfirmAnnounceOpen}
        title="Umumkan Hasil Seleksi SPMB?"
        description="Orang tua akan dapat melihat status Diterima/Cadangan langsung pada halaman Cek Status publik."
        confirmLabel="Ya, Umumkan"
        isLoading={isKeyPending("announce-period")}
        onConfirm={handleAnnounce}
      />
    </div>
  );
}
