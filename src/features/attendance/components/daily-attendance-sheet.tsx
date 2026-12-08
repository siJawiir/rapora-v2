"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { saveClassAttendanceAction } from "@/features/attendance/actions/attendance.actions";
import { DailyAttendanceHeader } from "@/features/attendance/components/daily-attendance-header";
import { DailyAttendanceRow } from "@/features/attendance/components/daily-attendance-row";
import type { DailyAttendanceRowItem } from "@/features/attendance/repositories/attendance.repository";
import {
  computeAttendanceSummary,
  type AttendanceStatusValue,
} from "@/features/attendance/utils/attendance-helpers";

interface DailyAttendanceSheetProps {
  classGroupId: string;
  dateKey: string;
  rows: DailyAttendanceRowItem[];
  hasSavedAnyDaily: boolean;
  canWrite: boolean;
}

type DraftMap = Partial<
  Record<string, { status: AttendanceStatusValue; note: string }>
>;

function buildInitialDraft(rows: readonly DailyAttendanceRowItem[]): DraftMap {
  const map: DraftMap = {};
  for (const row of rows) {
    map[row.studentId] = {
      status: row.savedStatus ?? "PRESENT",
      note: row.note,
    };
  }
  return map;
}

export function DailyAttendanceSheet({
  classGroupId,
  dateKey,
  rows,
  hasSavedAnyDaily,
  canWrite,
}: DailyAttendanceSheetProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<DraftMap>(() => buildInitialDraft(rows));
  const [isDirty, setIsDirty] = useState(!hasSavedAnyDaily && rows.length > 0);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.fullName.toLowerCase().includes(q) ||
        (r.nis?.toLowerCase().includes(q) ?? false)
    );
  }, [rows, search]);

  const summary = useMemo(() => {
    const statuses = rows.map(
      (r) => draft[r.studentId]?.status ?? "PRESENT"
    );
    return computeAttendanceSummary(statuses);
  }, [rows, draft]);

  function handleStatusChange(
    studentId: string,
    nextStatus: AttendanceStatusValue
  ): void {
    setDraft((prev) => ({
      ...prev,
      [studentId]: {
        status: nextStatus,
        note: prev[studentId]?.note ?? "",
      },
    }));
    setIsDirty(true);
  }

  function handleNoteChange(studentId: string, nextNote: string): void {
    setDraft((prev) => ({
      ...prev,
      [studentId]: {
        status: prev[studentId]?.status ?? "PRESENT",
        note: nextNote,
      },
    }));
    setIsDirty(true);
  }

  function markAllPresent(): void {
    const next: DraftMap = {};
    for (const row of rows) {
      next[row.studentId] = { status: "PRESENT", note: "" };
    }
    setDraft(next);
    setIsDirty(true);
  }

  function handleSave(): void {
    if (rows.length === 0) return;
    startTransition(async () => {
      const entries = rows.map((row) => ({
        studentId: row.studentId,
        enrollmentId: row.enrollmentId,
        status: draft[row.studentId]?.status ?? "PRESENT",
        note: draft[row.studentId]?.note ?? "",
      }));
      const res = await saveClassAttendanceAction({
        classGroupId,
        date: dateKey,
        entries,
      });
      if (res.serverError) {
        toast.error(res.serverError);
        return;
      }
      toast.success(`Absensi ${entries.length} siswa berhasil disimpan.`);
      setIsDirty(false);
      router.refresh();
    });
  }

  return (
    <Card className="overflow-hidden">
      <DailyAttendanceHeader
        search={search}
        onSearchChange={setSearch}
        totalFiltered={filteredRows.length}
        totalStudents={rows.length}
        isDirty={isDirty}
        hasSavedAnyDaily={hasSavedAnyDaily}
        canWrite={canWrite}
        isPending={isPending}
        summary={summary}
        onMarkAllPresent={markAllPresent}
        onSave={handleSave}
      />

      <CardContent className="divide-y divide-border/70 p-0">
        {filteredRows.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">
            {rows.length === 0
              ? "Belum ada siswa aktif pada rombel ini."
              : "Tidak ada siswa yang cocok dengan pencarian."}
          </p>
        ) : (
          filteredRows.map((row, idx) => (
            <DailyAttendanceRow
              key={row.studentId}
              row={row}
              displayOrder={idx + 1}
              status={draft[row.studentId]?.status ?? "PRESENT"}
              note={draft[row.studentId]?.note ?? ""}
              canWrite={canWrite}
              disabled={isPending}
              onStatusChange={handleStatusChange}
              onNoteChange={handleNoteChange}
            />
          ))
        )}
      </CardContent>
    </Card>
  );
}
