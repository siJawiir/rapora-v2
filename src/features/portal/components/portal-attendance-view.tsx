"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PortalLeaveDialog } from "@/features/portal/components/portal-leave-dialog";
import type { PortalAttendanceData } from "@/features/portal/types/portal.types";

interface PortalAttendanceViewProps {
  studentId: string;
  studentName: string;
  data: PortalAttendanceData;
}

const ATT_LABEL: Partial<Record<string, { label: string; variant: "success" | "warning" | "danger" | "default" }>> = {
  PRESENT: { label: "Hadir", variant: "success" },
  SICK: { label: "Sakit", variant: "warning" },
  PERMIT: { label: "Izin", variant: "default" },
  ABSENT: { label: "Alpa", variant: "danger" },
  LATE: { label: "Terlambat", variant: "warning" },
  DISPENSATION: { label: "Dispensasi", variant: "default" },
};

const LEAVE_BADGE: Record<"PENDING" | "APPROVED" | "REJECTED", { label: string; variant: "warning" | "success" | "danger" }> = {
  PENDING: { label: "Menunggu", variant: "warning" },
  APPROVED: { label: "Disetujui", variant: "success" },
  REJECTED: { label: "Ditolak", variant: "danger" },
};

export function PortalAttendanceView({
  studentId,
  studentName,
  data,
}: PortalAttendanceViewProps): React.JSX.Element {
  const [leaveOpen, setLeaveOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3.5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <Badge variant="success">Hadir {data.stats.present}</Badge>
          <Badge variant="warning">Sakit {data.stats.sick}</Badge>
          <Badge variant="default">Izin {data.stats.permit}</Badge>
          <Badge variant="danger">Alpa {data.stats.absent}</Badge>
        </div>

        <Button type="button" size="sm" onClick={() => { setLeaveOpen(true); }}>
          <Plus className="size-3.5" />
          <span>Ajukan Izin / Sakit</span>
        </Button>
      </div>

      {data.leaveRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pengajuan Izin Online</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {data.leaveRequests.map((lv) => {
              const badge = LEAVE_BADGE[lv.status];
              return (
                <div key={lv.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                  <div>
                    <p className="font-semibold text-foreground">
                      {lv.type === "SICK" ? "Sakit" : "Izin"} · {lv.dateFrom}
                      {lv.dateFrom !== lv.dateTo ? ` s.d. ${lv.dateTo}` : ""}
                    </p>
                    <p className="text-muted-foreground">{lv.reason}</p>
                  </div>
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Riwayat Kehadiran Terbaru</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border p-0">
          {data.recentAttendances.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              Belum ada catatan absensi harian.
            </p>
          ) : (
            data.recentAttendances.map((row) => {
              const meta = ATT_LABEL[row.status] ?? { label: row.status, variant: "default" as const };
              return (
                <div key={row.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                  <div>
                    <p className="font-medium text-foreground tabular-nums">{row.date}</p>
                    {row.note && <p className="text-muted-foreground">{row.note}</p>}
                  </div>
                  <Badge variant={meta.variant}>{meta.label}</Badge>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <PortalLeaveDialog
        open={leaveOpen}
        onOpenChange={setLeaveOpen}
        studentId={studentId}
        studentName={studentName}
      />
    </div>
  );
}
