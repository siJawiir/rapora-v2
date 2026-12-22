import { getTodayDateKeyInTz } from "@/lib/date-tz";

export type AttendanceStatusValue =
  | "PRESENT"
  | "SICK"
  | "PERMIT"
  | "ABSENT"
  | "LATE"
  | "DISPENSATION";

export interface AttendanceStatusMeta {
  value: AttendanceStatusValue;
  code: string;
  label: string;
  activeClass: string;
  badgeVariant: "success" | "warning" | "danger" | "default";
}

export const ATTENDANCE_STATUS_LIST: readonly AttendanceStatusValue[] = [
  "PRESENT",
  "SICK",
  "PERMIT",
  "ABSENT",
  "LATE",
  "DISPENSATION",
];

export const ATTENDANCE_STATUS_META: Record<
  AttendanceStatusValue,
  AttendanceStatusMeta
> = {
  PRESENT: {
    value: "PRESENT",
    code: "H",
    label: "Hadir",
    activeClass: "border-emerald-600 bg-emerald-600 text-white",
    badgeVariant: "success",
  },
  SICK: {
    value: "SICK",
    code: "S",
    label: "Sakit",
    activeClass: "border-amber-500 bg-amber-500 text-white",
    badgeVariant: "warning",
  },
  PERMIT: {
    value: "PERMIT",
    code: "I",
    label: "Izin",
    activeClass: "border-sky-600 bg-sky-600 text-white",
    badgeVariant: "default",
  },
  ABSENT: {
    value: "ABSENT",
    code: "A",
    label: "Alpa",
    activeClass: "border-rose-600 bg-rose-600 text-white",
    badgeVariant: "danger",
  },
  LATE: {
    value: "LATE",
    code: "T",
    label: "Terlambat",
    activeClass: "border-orange-500 bg-orange-500 text-white",
    badgeVariant: "warning",
  },
  DISPENSATION: {
    value: "DISPENSATION",
    code: "D",
    label: "Dispensasi",
    activeClass: "border-violet-600 bg-violet-600 text-white",
    badgeVariant: "default",
  },
};

export interface AttendanceSummary {
  present: number;
  sick: number;
  permit: number;
  absent: number;
  late: number;
  dispensation: number;
  total: number;
  attendanceRate: number | null;
}

export interface RecapEnrollmentInput {
  id: string;
  rollNumber: number | null;
  student: {
    id: string;
    fullName: string;
    nis: string | null;
    gender: "L" | "P";
  };
}

export interface RecapAttendanceInput {
  studentId: string;
  status: AttendanceStatusValue;
}

export interface StudentAttendanceRecapRow {
  studentId: string;
  rollNumber: number | null;
  fullName: string;
  nis: string | null;
  gender: "L" | "P";
  summary: AttendanceSummary;
}

const DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_KEY_RE = /^(\d{4})-(\d{2})$/;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function getTodayDateKey(now: Date = new Date()): string {
  return getTodayDateKeyInTz(undefined, now);
}

export function isValidDateKey(value: string | undefined | null): value is string {
  if (!value) return false;
  const match = DATE_KEY_RE.exec(value);
  if (!match) return false;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function parseDateKeyToUtcDate(dateKey: string): Date {
  if (!isValidDateKey(dateKey)) {
    throw new Error("Format tanggal harus YYYY-MM-DD dan valid.");
  }
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatUtcDateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const dt = parseDateKeyToUtcDate(dateKey);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatUtcDateKey(dt);
}

export function expandDateRange(
  dateFrom: string,
  dateTo: string,
  maxDays = 30
): string[] {
  const start = parseDateKeyToUtcDate(dateFrom);
  const end = parseDateKeyToUtcDate(dateTo);
  if (end.getTime() < start.getTime()) {
    throw new Error("Tanggal selesai tidak boleh lebih awal dari tanggal mulai.");
  }
  const diffDays =
    Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
  if (diffDays > maxDays) {
    throw new Error(`Rentang izin maksimal ${maxDays} hari dalam satu pengajuan.`);
  }
  const result: string[] = [];
  for (let i = 0; i < diffDays; i++) {
    result.push(shiftDateKey(dateFrom, i));
  }
  return result;
}

export function getMonthDateRangeUtc(
  monthKey: string
): { start: Date; endExclusive: Date } | null {
  const match = MONTH_KEY_RE.exec(monthKey);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  if (m < 1 || m > 12) return null;
  return {
    start: new Date(Date.UTC(y, m - 1, 1)),
    endExclusive: new Date(Date.UTC(y, m, 1)),
  };
}

export function computeAttendanceSummary(
  statuses: readonly AttendanceStatusValue[]
): AttendanceSummary {
  let present = 0;
  let sick = 0;
  let permit = 0;
  let absent = 0;
  let late = 0;
  let dispensation = 0;

  for (const s of statuses) {
    if (s === "PRESENT") present++;
    else if (s === "SICK") sick++;
    else if (s === "PERMIT") permit++;
    else if (s === "ABSENT") absent++;
    else if (s === "LATE") late++;
    else dispensation++;
  }

  const total = statuses.length;
  const attendanceRate =
    total > 0 ? Math.round(((present + late + dispensation) / total) * 100) : null;

  return { present, sick, permit, absent, late, dispensation, total, attendanceRate };
}

export function buildClassRecapRows(
  enrollments: readonly RecapEnrollmentInput[],
  attendances: readonly RecapAttendanceInput[]
): StudentAttendanceRecapRow[] {
  const byStudent = new Map<string, AttendanceStatusValue[]>();
  for (const row of attendances) {
    const list = byStudent.get(row.studentId);
    if (list) list.push(row.status);
    else byStudent.set(row.studentId, [row.status]);
  }

  return [...enrollments]
    .sort((a, b) => {
      const ra = a.rollNumber ?? Number.MAX_SAFE_INTEGER;
      const rb = b.rollNumber ?? Number.MAX_SAFE_INTEGER;
      if (ra !== rb) return ra - rb;
      return a.student.fullName.localeCompare(b.student.fullName, "id");
    })
    .map((en) => ({
      studentId: en.student.id,
      rollNumber: en.rollNumber,
      fullName: en.student.fullName,
      nis: en.student.nis,
      gender: en.student.gender,
      summary: computeAttendanceSummary(byStudent.get(en.student.id) ?? []),
    }));
}
