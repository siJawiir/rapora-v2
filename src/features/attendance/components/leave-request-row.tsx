"use client";

import { Check, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { reviewLeaveRequestAction } from "@/features/attendance/actions/leave-request.actions";
import type { LeaveRequestItem } from "@/features/attendance/repositories/attendance.repository";

interface LeaveRequestRowProps {
  item: LeaveRequestItem;
  canApprove: boolean;
}

const STATUS_BADGE: Record<
  LeaveRequestItem["status"],
  { label: string; variant: "warning" | "success" | "danger" }
> = {
  PENDING: { label: "Menunggu", variant: "warning" },
  APPROVED: { label: "Disetujui", variant: "success" },
  REJECTED: { label: "Ditolak", variant: "danger" },
};

export function LeaveRequestRow({
  item,
  canApprove,
}: LeaveRequestRowProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const statusInfo = STATUS_BADGE[item.status];
  const dateLabel =
    item.dateFrom === item.dateTo
      ? item.dateFrom
      : `${item.dateFrom} s.d. ${item.dateTo}`;

  function handleDecision(decision: "APPROVED" | "REJECTED"): void {
    startTransition(async () => {
      const res = await reviewLeaveRequestAction({
        leaveRequestId: item.id,
        decision,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(
        decision === "APPROVED"
          ? "Izin disetujui dan otomatis tercatat ke absensi."
          : "Pengajuan izin ditolak."
      );
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-2.5 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3.5">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-foreground">
            {item.studentName}
          </p>
          <Badge variant={item.type === "SICK" ? "warning" : "default"}>
            {item.type === "SICK" ? "Sakit" : "Izin"}
          </Badge>
          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
          <span className="text-xs text-muted-foreground tabular-nums">
            {dateLabel}
          </span>
        </div>

        <p className="text-sm text-muted-foreground">{item.reason}</p>
        <p className="text-xs text-muted-foreground">
          Diajukan oleh {item.requestedByName}
          {item.reviewedByName ? ` · Diproses ${item.reviewedByName}` : ""}
        </p>
      </div>

      {item.status === "PENDING" && canApprove && (
        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isPending}
            onClick={() => {
              handleDecision("REJECTED");
            }}
          >
            <X className="text-destructive" />
            <span>Tolak</span>
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={isPending}
            onClick={() => {
              handleDecision("APPROVED");
            }}
          >
            <Check />
            <span>Setujui</span>
          </Button>
        </div>
      )}
    </div>
  );
}
