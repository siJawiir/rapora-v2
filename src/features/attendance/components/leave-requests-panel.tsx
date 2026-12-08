"use client";

import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CreateLeaveDialog } from "@/features/attendance/components/create-leave-dialog";
import { LeaveRequestRow } from "@/features/attendance/components/leave-request-row";
import type {
  DailyAttendanceRowItem,
  LeaveRequestItem,
} from "@/features/attendance/repositories/attendance.repository";
import { cn } from "@/lib/utils";

interface LeaveRequestsPanelProps {
  classGroupId: string;
  defaultDateKey: string;
  students: DailyAttendanceRowItem[];
  leaveRequests: LeaveRequestItem[];
  canWrite: boolean;
  canApprove: boolean;
}

type StatusFilter = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

const FILTER_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: "PENDING", label: "Menunggu" },
  { key: "APPROVED", label: "Disetujui" },
  { key: "REJECTED", label: "Ditolak" },
  { key: "ALL", label: "Semua" },
];

export function LeaveRequestsPanel({
  classGroupId,
  defaultDateKey,
  students,
  leaveRequests,
  canWrite,
  canApprove,
}: LeaveRequestsPanelProps): React.JSX.Element {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = useMemo(() => {
    if (statusFilter === "ALL") return leaveRequests;
    return leaveRequests.filter((lv) => lv.status === statusFilter);
  }, [leaveRequests, statusFilter]);

  return (
    <>
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/40 p-0.5">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => {
                  setStatusFilter(opt.key);
                }}
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  statusFilter === opt.key
                    ? "bg-background text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {canWrite && students.length > 0 && (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setDialogOpen(true);
              }}
            >
              <Plus className="size-4" />
              <span>Catat Izin / Sakit</span>
            </Button>
          )}
        </CardHeader>

        <CardContent className="divide-y divide-border/70 p-0">
          {filtered.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              Belum ada pengajuan izin pada filter ini.
            </p>
          ) : (
            filtered.map((item) => (
              <LeaveRequestRow
                key={item.id}
                item={item}
                canApprove={canApprove}
              />
            ))
          )}
        </CardContent>
      </Card>

      <CreateLeaveDialog
        key={classGroupId}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        classGroupId={classGroupId}
        defaultDateKey={defaultDateKey}
        students={students}
        canApprove={canApprove}
      />
    </>
  );
}
