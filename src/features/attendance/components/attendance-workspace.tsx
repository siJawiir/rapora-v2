"use client";

import { BarChart2, CalendarCheck2, FileClock } from "lucide-react";
import { parseAsString, useQueryStates } from "nuqs";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import type { OptionItem } from "@/components/ui/input-option";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AttendanceFilterBar } from "@/features/attendance/components/attendance-filter-bar";
import { AttendanceRecapTable } from "@/features/attendance/components/attendance-recap-table";
import { AttendanceRecapToolbar } from "@/features/attendance/components/attendance-recap-toolbar";
import { DailyAttendanceSheet } from "@/features/attendance/components/daily-attendance-sheet";
import { LeaveRequestsPanel } from "@/features/attendance/components/leave-requests-panel";
import type { AttendancePageData } from "@/features/attendance/types/attendance.types";
import { getTodayDateKey } from "@/features/attendance/utils/attendance-helpers";

interface AttendanceWorkspaceProps {
  data: AttendancePageData;
  canWrite: boolean;
  canApproveLeave: boolean;
  activeTab: "daily" | "leaves" | "recap";
}

export function AttendanceWorkspace({
  data,
  canWrite,
  canApproveLeave,
  activeTab,
}: AttendanceWorkspaceProps): React.JSX.Element {
  const activeClass = data.activeClassGroup;
  const [recapSearch, setRecapSearch] = useState("");
  const [, setQuery] = useQueryStates(
    {
      classId: parseAsString,
      date: parseAsString,
      month: parseAsString,
      tab: parseAsString,
    },
    { shallow: false }
  );

  const classOptions: OptionItem[] = useMemo(
    () =>
      data.classGroups.map((cg) => ({
        value: cg.id,
        label: cg.name,
        description: `${cg.gradeLevelName} · ${cg.isHomeroom ? "Perwalian Saya" : (cg.homeroomStaffName ?? "Belum ada wali kelas")}`,
      })),
    [data.classGroups]
  );

  const filteredRecapRows = useMemo(() => {
    const q = recapSearch.trim().toLowerCase();
    if (!q) return data.recapRows;
    return data.recapRows.filter(
      (r) =>
        r.fullName.toLowerCase().includes(q) ||
        (r.nis?.toLowerCase().includes(q) ?? false)
    );
  }, [data.recapRows, recapSearch]);

  function pushQuery(updates: {
    classId?: string;
    date?: string;
    month?: string;
    tab?: string;
  }): void {
    void setQuery({
      classId: updates.classId ?? activeClass?.id ?? null,
      date: updates.date ?? data.dateKey,
      month: updates.month ?? data.monthKey,
      tab: updates.tab ?? activeTab,
    });
  }

  if (!activeClass) {
    return (
      <div className="rounded-[28px] border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Tidak ada rombel yang dapat diakses untuk pengisian absensi.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AttendanceFilterBar
        activeClass={activeClass}
        classOptions={classOptions}
        dateKey={data.dateKey}
        todayKey={getTodayDateKey()}
        onClassChange={(nextId) => {
          pushQuery({ classId: nextId });
        }}
        onDateChange={(nextDate) => {
          pushQuery({ date: nextDate });
        }}
      />

      <Tabs
        value={activeTab}
        onValueChange={(nextTab) => {
          pushQuery({ tab: String(nextTab) });
        }}
        className="space-y-3 sm:space-y-4"
      >
        <TabsList className="grid w-full grid-cols-3 sm:inline-flex sm:w-fit">
          <TabsTrigger value="daily" className="px-2 sm:px-3.5">
            <CalendarCheck2 />
            <span className="sm:hidden">Harian</span>
            <span className="hidden sm:inline">Input Harian ({data.dailyRows.length})</span>
          </TabsTrigger>
          <TabsTrigger value="leaves" className="px-2 sm:px-3.5">
            <FileClock />
            <span className="sm:hidden">Izin</span>
            <span className="hidden sm:inline">Izin &amp; Sakit</span>
            {data.pendingLeavesCount > 0 && (
              <Badge variant="warning" className="ml-0.5 px-1.5 py-0 text-[10px]">
                {data.pendingLeavesCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="recap" className="px-2 sm:px-3.5">
            <BarChart2 />
            <span className="sm:hidden">Rekap</span>
            <span className="hidden sm:inline">Rekap Kehadiran</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="daily">
          <DailyAttendanceSheet
            key={`${activeClass.id}-${data.dateKey}-${String(data.hasSavedAnyDaily)}`}
            classGroupId={activeClass.id}
            dateKey={data.dateKey}
            rows={data.dailyRows}
            hasSavedAnyDaily={data.hasSavedAnyDaily}
            canWrite={canWrite}
          />
        </TabsContent>

        <TabsContent value="leaves">
          <LeaveRequestsPanel
            classGroupId={activeClass.id}
            defaultDateKey={data.dateKey}
            students={data.dailyRows}
            leaveRequests={data.leaveRequests}
            canWrite={canWrite}
            canApprove={canApproveLeave}
          />
        </TabsContent>

        <TabsContent value="recap">
          <AttendanceRecapToolbar
            search={recapSearch}
            onSearchChange={setRecapSearch}
            totalFiltered={filteredRecapRows.length}
            monthKey={data.monthKey}
            monthOptions={data.monthOptions}
            onMonthChange={(nextMonth) => {
              pushQuery({ month: nextMonth, tab: "recap" });
            }}
          />
          <AttendanceRecapTable rows={filteredRecapRows} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
