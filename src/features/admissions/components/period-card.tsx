"use client";

import { Lock, Megaphone, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge, type StatusBadgeVariant } from "@/components/ui/status-badge";
import type { AdmissionPeriodItem } from "@/features/admissions/types/admission.types";
import { getPeriodStatusLabel } from "@/features/admissions/utils/admission-helpers";
import type { AdmissionPeriodStatus } from "@/generated/prisma/client";

interface PeriodCardProps {
  period: AdmissionPeriodItem;
  canManage: boolean;
  isPending: boolean;
  onRequestStatus: (
    periodId: string,
    periodName: string,
    nextStatus: "OPEN" | "CLOSED" | "ANNOUNCED"
  ) => void;
}

function getPeriodBadgeVariant(status: AdmissionPeriodStatus): StatusBadgeVariant {
  switch (status) {
    case "OPEN":
      return "success";
    case "SELECTION":
      return "info";
    case "ANNOUNCED":
      return "purple";
    case "CLOSED":
      return "warning";
    default:
      return "secondary";
  }
}

export function PeriodCard({
  period,
  canManage,
  isPending,
  onRequestStatus,
}: PeriodCardProps): React.JSX.Element {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-bold text-foreground">{period.name}</h4>
            <StatusBadge
              label={getPeriodStatusLabel(period.status)}
              variant={getPeriodBadgeVariant(period.status)}
            />
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {period.academicYearName} · {period.gradeLevelName} · Jadwal {period.openAt} s.d.{" "}
            {period.closeAt} · {period.totalApplications}/{period.capacity} kursi terisi
          </p>
        </div>

        {canManage && (
          <div className="flex flex-wrap gap-2">
            {period.status !== "OPEN" && (
              <Button
                type="button"
                size="sm"
                disabled={isPending}
                onClick={() => {
                  onRequestStatus(period.id, period.name, "OPEN");
                }}
                className="h-8 gap-1.5 text-xs"
              >
                <Play className="size-3.5" />
                <span>Buka Pendaftaran</span>
              </Button>
            )}
            {period.status === "OPEN" && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isPending}
                onClick={() => {
                  onRequestStatus(period.id, period.name, "CLOSED");
                }}
                className="h-8 gap-1.5 text-xs"
              >
                <Lock className="size-3.5" />
                <span>Tutup</span>
              </Button>
            )}
            {period.status === "SELECTION" && (
              <Button
                type="button"
                size="sm"
                disabled={isPending}
                onClick={() => {
                  onRequestStatus(period.id, period.name, "ANNOUNCED");
                }}
                className="h-8 gap-1.5 text-xs"
              >
                <Megaphone className="size-3.5" />
                <span>Umumkan Hasil</span>
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {period.tracks.map((track) => (
          <Badge key={track.id} variant="outline" className="text-xs tabular-nums">
            {track.name}: {track.filledCount}/{track.quotaCount}
          </Badge>
        ))}
      </div>
    </div>
  );
}
