"use client";

import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  FilterChipGroup,
  type FilterChipOption,
} from "@/components/ui/filter-chip-group";
import { CreateLeaveDialog } from "@/features/attendance/components/create-leave-dialog";
import { LeaveRequestRow } from "@/features/attendance/components/leave-request-row";
import type {
  DailyAttendanceRowItem,
  LeaveRequestItem,
} from "@/features/attendance/repositories/attendance.repository";

interface LeaveRequestsPanelProps {
  classGroupId: string;
  defaultDateKey: string;
  students: DailyAttendanceRowItem[];
  leaveRequests: LeaveRequestItem[];
  canWrite: boolean;
  canApprove: boolean;
}

type StatusFilter = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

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

  const filterOptions = useMemo<FilterChipOption<StatusFilter>[]>(() => {
    const counts = { PENDING: 0, APPROVED: 0, REJECTED: 0 };
    for (const lv of leaveRequests) {
      counts[lv.status] += 1;
    }
    return [
      { value: "ALL", label: "Semua", count: leaveRequests.length },
      { value: "PENDING", label: "Menunggu", count: counts.PENDING },
      { value: "APPROVED", label: "Disetujui", count: counts.APPROVED },
      { value: "REJECTED", label: "Ditolak", count: counts.REJECTED },
    ];
  }, [leaveRequests]);

  const filtered = useMemo(() => {
    if (statusFilter === "ALL") return leaveRequests;
    return leaveRequests.filter((lv) => lv.status === statusFilter);
  }, [leaveRequests, statusFilter]);

  return (
    <>
      <Card
        padding="none"
        className="overflow-hidden rounded-[24px] sm:rounded-[28px]"
      >
        <CardHeader className="flex flex-col gap-2.5 border-b border-border p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <FilterChipGroup
            size="sm"
            options={filterOptions}
            value={statusFilter}
            onValueChange={setStatusFilter}
            ariaLabel="Filter status izin"
          />

          {canWrite && students.length > 0 && (
            <Button
              type="button"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => {
                setDialogOpen(true);
              }}
            >
              <Plus />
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
