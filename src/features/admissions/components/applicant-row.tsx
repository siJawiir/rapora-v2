"use client";

import { Eye, FileCheck2, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge, type StatusBadgeVariant } from "@/components/ui/status-badge";
import type { ApplicantRowItem } from "@/features/admissions/types/admission.types";
import { getApplicationStatusLabel } from "@/features/admissions/utils/admission-helpers";
import type { ApplicationStatus } from "@/generated/prisma/client";

interface ApplicantRowProps {
  applicant: ApplicantRowItem;
  onInspect: (id: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? "S"}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

function getStatusVariant(status: ApplicationStatus): StatusBadgeVariant {
  switch (status) {
    case "VERIFIED":
    case "ACCEPTED":
    case "RE_REGISTERED":
    case "ENROLLED":
      return "success";
    case "REVISION_NEEDED":
    case "WAITLISTED":
      return "warning";
    case "REJECTED":
    case "WITHDRAWN":
      return "danger";
    case "VERIFYING":
      return "info";
    default:
      return "secondary";
  }
}

export function ApplicantRow({
  applicant,
  onInspect,
}: ApplicantRowProps): React.JSX.Element {
  const validDocsCount = applicant.documents.filter((d) => d.status === "VALID").length;
  const totalDocsCount = applicant.documents.length;

  return (
    <div className="flex flex-col gap-2.5 px-3.5 py-3 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
          {getInitials(applicant.fullName)}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-sm font-semibold text-foreground">
              {applicant.fullName}
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              {applicant.registrationNumber}
            </Badge>
            <Badge variant="secondary" className="text-[10px]">
              {applicant.trackName}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-muted-foreground">
            <span>
              Usia 1 Jul: <strong className="text-foreground/80">{applicant.ageLabel}</strong>
            </span>
            {applicant.distanceMeters !== null && (
              <span className="inline-flex items-center gap-0.5 tabular-nums">
                <MapPin className="size-3" />
                <span>{applicant.distanceMeters} m</span>
              </span>
            )}
            <span className="inline-flex items-center gap-0.5 tabular-nums">
              <FileCheck2 className="size-3" />
              <span>
                Berkas {validDocsCount}/{totalDocsCount} valid
              </span>
            </span>
            <span>Wali: {applicant.guardian.fullName}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pl-12 sm:shrink-0 sm:justify-end sm:pl-0">
        <StatusBadge
          label={getApplicationStatusLabel(applicant.status)}
          variant={getStatusVariant(applicant.status)}
          className="text-[11px]"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            onInspect(applicant.id);
          }}
          className="h-8 gap-1.5 px-2.5 text-xs"
        >
          <Eye className="size-3.5" />
          <span>Periksa</span>
        </Button>
      </div>
    </div>
  );
}
