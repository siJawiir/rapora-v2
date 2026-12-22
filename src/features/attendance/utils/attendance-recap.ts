import type { AttendanceMonthOption } from "@/features/attendance/types/attendance.types";
import type {
  AttendanceStatusValue,
  AttendanceSummary,
  RecapEnrollmentInput,
  StudentAttendanceRecapRow,
} from "@/features/attendance/utils/attendance-helpers";

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export function buildAcademicMonthOptions(
  startYear: number,
  currentMonthKey: string
): AttendanceMonthOption[] {
  const options: AttendanceMonthOption[] = [
    { value: "ALL", label: "Semua Bulan (Tahun Ajaran)" },
  ];
  const seen = new Set<string>(["ALL"]);
  for (let offset = 0; offset < 12; offset++) {
    const monthIndex = (6 + offset) % 12;
    const year = monthIndex >= 6 ? startYear : startYear + 1;
    const key = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
    seen.add(key);
    options.push({ value: key, label: `${MONTH_NAMES_ID[monthIndex]} ${year}` });
  }
  if (currentMonthKey !== "ALL" && !seen.has(currentMonthKey)) {
    const [y, m] = currentMonthKey.split("-").map(Number);
    if (y && m >= 1 && m <= 12) {
      options.push({
        value: currentMonthKey,
        label: `${MONTH_NAMES_ID[m - 1]} ${y}`,
      });
    }
  }
  return options;
}

export interface AttendanceStatusGroupInput {
  studentId: string;
  status: AttendanceStatusValue;
  _count: { _all: number };
}

function emptySummary(): AttendanceSummary {
  return {
    present: 0,
    sick: 0,
    permit: 0,
    absent: 0,
    late: 0,
    dispensation: 0,
    total: 0,
    attendanceRate: null,
  };
}

export function buildClassRecapRowsFromGroups(
  enrollments: readonly RecapEnrollmentInput[],
  groups: readonly AttendanceStatusGroupInput[]
): StudentAttendanceRecapRow[] {
  const byStudent = new Map<string, AttendanceSummary>();
  for (const grp of groups) {
    const count = grp._count._all;
    const cur = byStudent.get(grp.studentId) ?? emptySummary();
    cur.total += count;
    if (grp.status === "PRESENT") cur.present += count;
    else if (grp.status === "SICK") cur.sick += count;
    else if (grp.status === "PERMIT") cur.permit += count;
    else if (grp.status === "ABSENT") cur.absent += count;
    else if (grp.status === "LATE") cur.late += count;
    else cur.dispensation += count;
    byStudent.set(grp.studentId, cur);
  }

  return [...enrollments]
    .sort((a, b) => {
      const ra = a.rollNumber ?? Number.MAX_SAFE_INTEGER;
      const rb = b.rollNumber ?? Number.MAX_SAFE_INTEGER;
      if (ra !== rb) return ra - rb;
      return a.student.fullName.localeCompare(b.student.fullName, "id");
    })
    .map((en) => {
      const summary = byStudent.get(en.student.id) ?? emptySummary();
      const effectivePresent =
        summary.present + summary.late + summary.dispensation;
      const attendanceRate =
        summary.total > 0
          ? Math.round((effectivePresent / summary.total) * 100)
          : null;
      return {
        studentId: en.student.id,
        rollNumber: en.rollNumber,
        fullName: en.student.fullName,
        nis: en.student.nis,
        gender: en.student.gender,
        summary: { ...summary, attendanceRate },
      };
    });
}
