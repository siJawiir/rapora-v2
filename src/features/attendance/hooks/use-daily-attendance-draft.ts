"use client";

import { useMemo, useState } from "react";
import { saveClassAttendanceAction } from "@/features/attendance/actions/attendance.actions";
import type { DailyAttendanceRowItem } from "@/features/attendance/repositories/attendance.repository";
import {
  computeAttendanceSummary,
  type AttendanceStatusValue,
  type AttendanceSummary,
} from "@/features/attendance/utils/attendance-helpers";
import { useAppAction } from "@/hooks/use-app-action";
import { useFormDraftStore } from "@/stores/form-draft-store";

export type AttendanceDraftMap = Partial<
  Record<string, { status: AttendanceStatusValue; note: string }>
>;

function buildInitialDraft(
  rows: readonly DailyAttendanceRowItem[]
): AttendanceDraftMap {
  const map: AttendanceDraftMap = {};
  for (const row of rows) {
    map[row.studentId] = {
      status: row.savedStatus ?? "PRESENT",
      note: row.note,
    };
  }
  return map;
}

function readPersistedDraft(draftKey: string): AttendanceDraftMap | null {
  const stored = useFormDraftStore.getState().attendanceDrafts[draftKey]?.data;
  if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
    return null;
  }
  return Object.keys(stored).length > 0 ? stored : null;
}

export interface UseDailyAttendanceDraftReturn {
  draft: AttendanceDraftMap;
  isDirty: boolean;
  restoredFromDraft: boolean;
  isSaving: boolean;
  summary: AttendanceSummary;
  handleStatusChange: (
    studentId: string,
    nextStatus: AttendanceStatusValue
  ) => void;
  handleNoteChange: (studentId: string, nextNote: string) => void;
  markAllPresent: () => void;
  handleDiscardDraft: () => void;
  handleSave: () => void;
}

export function useDailyAttendanceDraft(args: {
  classGroupId: string;
  dateKey: string;
  rows: DailyAttendanceRowItem[];
  hasSavedAnyDaily: boolean;
}): UseDailyAttendanceDraftReturn {
  const draftKey = `${args.classGroupId}:${args.dateKey}`;
  const saveDraft = useFormDraftStore((s) => s.saveDraft);
  const clearDraft = useFormDraftStore((s) => s.clearDraft);

  const [initialMeta] = useState<{
    draft: AttendanceDraftMap;
    restored: boolean;
  }>(() => {
    const base = buildInitialDraft(args.rows);
    const saved = readPersistedDraft(draftKey);
    if (!saved) return { draft: base, restored: false };
    return { draft: { ...base, ...saved }, restored: true };
  });

  const [draft, setDraft] = useState<AttendanceDraftMap>(initialMeta.draft);
  const [isDirty, setIsDirty] = useState(
    initialMeta.restored || (!args.hasSavedAnyDaily && args.rows.length > 0)
  );
  const [restoredFromDraft, setRestoredFromDraft] = useState(
    initialMeta.restored
  );

  const saveMutation = useAppAction({
    action: saveClassAttendanceAction,
    refreshRouter: true,
    successMessage: (_data, input) =>
      `Absensi ${input.entries.length} siswa berhasil disimpan.`,
    onSuccess: () => {
      clearDraft("attendanceDrafts", draftKey);
      setIsDirty(false);
      setRestoredFromDraft(false);
    },
  });

  const summary = useMemo(
    () =>
      computeAttendanceSummary(
        args.rows.map((r) => draft[r.studentId]?.status ?? "PRESENT")
      ),
    [args.rows, draft]
  );

  function updateDraft(next: AttendanceDraftMap): void {
    setDraft(next);
    setIsDirty(true);
    saveDraft("attendanceDrafts", draftKey, next);
  }

  return {
    draft,
    isDirty,
    restoredFromDraft,
    isSaving: saveMutation.isPending,
    summary,
    handleStatusChange: (studentId, nextStatus): void => {
      updateDraft({
        ...draft,
        [studentId]: { status: nextStatus, note: draft[studentId]?.note ?? "" },
      });
    },
    handleNoteChange: (studentId, nextNote): void => {
      updateDraft({
        ...draft,
        [studentId]: {
          status: draft[studentId]?.status ?? "PRESENT",
          note: nextNote,
        },
      });
    },
    markAllPresent: (): void => {
      const next: AttendanceDraftMap = {};
      for (const row of args.rows) {
        next[row.studentId] = { status: "PRESENT", note: "" };
      }
      updateDraft(next);
    },
    handleDiscardDraft: (): void => {
      clearDraft("attendanceDrafts", draftKey);
      setDraft(buildInitialDraft(args.rows));
      setRestoredFromDraft(false);
      setIsDirty(!args.hasSavedAnyDaily && args.rows.length > 0);
    },
    handleSave: (): void => {
      if (args.rows.length === 0) return;
      saveMutation.mutate({
        classGroupId: args.classGroupId,
        date: args.dateKey,
        entries: args.rows.map((row) => ({
          studentId: row.studentId,
          enrollmentId: row.enrollmentId,
          status: draft[row.studentId]?.status ?? "PRESENT",
          note: draft[row.studentId]?.note ?? "",
        })),
      });
    },
  };
}
