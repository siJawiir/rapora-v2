"use client";

import { useMemo, useState } from "react";
import { StickySaveBar } from "@/components/shared/sticky-save-bar";
import { Card, CardContent } from "@/components/ui/card";
import { DailyAttendanceHeader } from "@/features/attendance/components/daily-attendance-header";
import { DailyAttendanceRow } from "@/features/attendance/components/daily-attendance-row";
import { useDailyAttendanceDraft } from "@/features/attendance/hooks/use-daily-attendance-draft";
import type { DailyAttendanceRowItem } from "@/features/attendance/repositories/attendance.repository";

interface DailyAttendanceSheetProps {
  classGroupId: string;
  dateKey: string;
  rows: DailyAttendanceRowItem[];
  hasSavedAnyDaily: boolean;
  canWrite: boolean;
}

export function DailyAttendanceSheet({
  classGroupId,
  dateKey,
  rows,
  hasSavedAnyDaily,
  canWrite,
}: DailyAttendanceSheetProps): React.JSX.Element {
  const [search, setSearch] = useState("");
  const state = useDailyAttendanceDraft({
    classGroupId,
    dateKey,
    rows,
    hasSavedAnyDaily,
  });

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.fullName.toLowerCase().includes(q) ||
        (r.nis?.toLowerCase().includes(q) ?? false)
    );
  }, [rows, search]);

  const showFloatingBar = canWrite && state.isDirty && rows.length > 0;
  const stickyLabel = state.restoredFromDraft
    ? "Draf dipulihkan"
    : "Belum disimpan";

  return (
    <div className={showFloatingBar ? "space-y-3 pb-16 lg:pb-0" : "space-y-3"}>
      <Card padding="none" className="overflow-hidden rounded-[24px] sm:rounded-[28px]">
        <DailyAttendanceHeader
          search={search}
          onSearchChange={setSearch}
          totalStudents={rows.length}
          isDirty={state.isDirty}
          hasSavedAnyDaily={hasSavedAnyDaily}
          canWrite={canWrite}
          isPending={state.isSaving}
          summary={state.summary}
          onMarkAllPresent={state.markAllPresent}
          onSave={state.handleSave}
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
                status={state.draft[row.studentId]?.status ?? "PRESENT"}
                note={state.draft[row.studentId]?.note ?? ""}
                canWrite={canWrite}
                disabled={state.isSaving}
                onStatusChange={state.handleStatusChange}
                onNoteChange={state.handleNoteChange}
              />
            ))
          )}
        </CardContent>
      </Card>

      <StickySaveBar
        dirtyCount={showFloatingBar ? 1 : 0}
        label={stickyLabel}
        isSaving={state.isSaving}
        saveLabel="Simpan"
        onSave={state.handleSave}
        onReset={state.handleDiscardDraft}
      />
    </div>
  );
}
