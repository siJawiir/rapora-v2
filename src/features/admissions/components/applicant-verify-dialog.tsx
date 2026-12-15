"use client";

import { BaseDialog } from "@/components/ui/base-dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import { ApplicantVerifyBody } from "@/features/admissions/components/applicant-verify-body";
import type { ApplicantRowItem } from "@/features/admissions/types/admission.types";
import { getApplicationStatusLabel } from "@/features/admissions/utils/admission-helpers";

interface ApplicantVerifyDialogProps {
  applicant: ApplicantRowItem | null;
  canVerify: boolean;
  onClose: () => void;
}

export function ApplicantVerifyDialog({
  applicant,
  canVerify,
  onClose,
}: ApplicantVerifyDialogProps): React.JSX.Element {
  return (
    <BaseDialog
      open={Boolean(applicant)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={applicant ? `Verifikasi Berkas · ${applicant.fullName}` : "Verifikasi Berkas"}
      description={
        applicant
          ? `${applicant.registrationNumber} · ${applicant.trackName} · NIK ${applicant.maskedNik}`
          : undefined
      }
      headerRight={
        applicant ? (
          <StatusBadge label={getApplicationStatusLabel(applicant.status)} variant="info" />
        ) : null
      }
      size="2xl"
    >
      {applicant && (
        <ApplicantVerifyBody
          key={applicant.id}
          applicant={applicant}
          canVerify={canVerify}
          onClose={onClose}
        />
      )}
    </BaseDialog>
  );
}
