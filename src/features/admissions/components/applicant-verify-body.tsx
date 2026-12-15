"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { FormTextarea } from "@/components/forms/form-textarea";
import { Button } from "@/components/ui/button";
import {
  runAiConsistencyAction,
  updateApplicationStatusAction,
  verifyAdmissionDocumentAction,
} from "@/features/admissions/actions/verification.actions";
import { ApplicantAiPanel } from "@/features/admissions/components/applicant-ai-panel";
import { ApplicantDocChecklist } from "@/features/admissions/components/applicant-doc-checklist";
import { ApplicantDocInspector } from "@/features/admissions/components/applicant-doc-inspector";
import { useAdmissionAction } from "@/features/admissions/hooks/use-admission-action";
import {
  applicationDecisionFormSchema,
  type ApplicationDecisionFormValues,
} from "@/features/admissions/schemas/admission-form.schemas";
import type {
  AiConsistencyReport,
  ApplicantRowItem,
} from "@/features/admissions/types/admission.types";
import { getApplicationStatusLabel } from "@/features/admissions/utils/admission-helpers";

interface ApplicantVerifyBodyProps {
  applicant: ApplicantRowItem;
  canVerify: boolean;
  onClose: () => void;
}

export function ApplicantVerifyBody({
  applicant,
  canVerify,
  onClose,
}: ApplicantVerifyBodyProps): React.JSX.Element {
  const { isPending, isKeyPending, run } = useAdmissionAction();
  const [selectedDocId, setSelectedDocId] = useState(
    () => applicant.documents.at(0)?.id ?? ""
  );
  const [aiReport, setAiReport] = useState<AiConsistencyReport | null>(null);

  const methods = useForm<ApplicationDecisionFormValues>({
    resolver: zodResolver(applicationDecisionFormSchema),
    defaultValues: { decisionNote: applicant.decisionNote ?? "" },
  });

  function handleDocDecision(docId: string, status: "VALID" | "INVALID"): void {
    const note = status === "INVALID" ? "Berkas kurang jelas / tidak sesuai." : undefined;
    run(`doc-${docId}`, () => verifyAdmissionDocumentAction({ documentId: docId, status, note }), {
      successMessage: status === "VALID" ? "Berkas ditandai Valid." : "Berkas ditandai Revisi.",
      errorFallback: "Gagal memperbarui status berkas.",
    });
  }

  function handleRunAi(): void {
    run("ai-check", () => runAiConsistencyAction({ applicationId: applicant.id }), {
      successMessage: "Pemeriksaan konsistensi selesai.",
      errorFallback: "Gagal menjalankan pemeriksaan.",
      onSuccess: (report) => {
        setAiReport(report);
      },
    });
  }

  function handleStatusDecision(status: "REVISION_NEEDED" | "VERIFIED" | "REJECTED"): void {
    const note = methods.getValues("decisionNote").trim();
    if ((status === "REVISION_NEEDED" || status === "REJECTED") && note.length < 3) {
      methods.setError("decisionNote", {
        type: "manual",
        message: "Tuliskan alasan/catatan minimal 3 karakter.",
      });
      return;
    }

    run(
      `status-${status}`,
      () =>
        updateApplicationStatusAction({
          applicationId: applicant.id,
          status,
          decisionNote: note ? note : undefined,
        }),
      {
        successMessage: `Status ${applicant.fullName} diubah menjadi ${getApplicationStatusLabel(status)}.`,
        errorFallback: "Gagal memperbarui status pendaftar.",
        onSuccess: onClose,
      }
    );
  }

  return (
    <div className="grid gap-4 pt-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="space-y-3">
        <div className="space-y-1 rounded-xl border border-border bg-muted/20 p-3 text-xs">
          <p className="font-semibold text-foreground">Ringkasan Biodata &amp; Wali</p>
          <p className="text-muted-foreground">
            TTL: {applicant.birthPlace}, {applicant.birthDate} ({applicant.ageLabel})
          </p>
          <p className={applicant.ageEligible ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600"}>
            {applicant.ageMessage}
          </p>
          <p className="text-muted-foreground">Alamat: {applicant.address}</p>
          <p className="text-muted-foreground">
            Wali: {applicant.guardian.fullName} ({applicant.guardian.relationship}) · {applicant.guardian.phone}
          </p>
        </div>

        <ApplicantAiPanel
          report={aiReport}
          isChecking={isKeyPending("ai-check")}
          onRunCheck={handleRunAi}
        />

        <ApplicantDocChecklist
          documents={applicant.documents}
          selectedDocId={selectedDocId}
          canVerify={canVerify}
          isPending={isPending}
          onSelectDoc={setSelectedDocId}
          onDecideDoc={handleDocDecision}
        />

        <FormProvider {...methods}>
          <FormTextarea<ApplicationDecisionFormValues>
            name="decisionNote"
            label="Catatan Verifikasi / Revisi"
            placeholder="Wajib diisi bila meminta revisi berkas atau menolak pendaftaran..."
            rows={2}
          />
        </FormProvider>

        {canVerify && (
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isPending}
              onClick={() => { handleStatusDecision("REVISION_NEEDED"); }}
              className="flex-1 gap-1 text-xs"
            >
              <RotateCcw className="size-3.5" />
              <span>Minta Revisi</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={isPending}
              onClick={() => { handleStatusDecision("REJECTED"); }}
              className="gap-1 text-xs"
            >
              <XCircle className="size-3.5" />
              <span>Tolak</span>
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isPending}
              onClick={() => { handleStatusDecision("VERIFIED"); }}
              className="flex-1 gap-1 text-xs"
            >
              <CheckCircle2 className="size-3.5" />
              <span>Lolos Verifikasi</span>
            </Button>
          </div>
        )}
      </div>

      <ApplicantDocInspector
        documents={applicant.documents}
        selectedDocId={selectedDocId}
        onSelectDoc={setSelectedDocId}
      />
    </div>
  );
}
