import { describe, expect, it } from "vitest";
import {
  buildClassRecapRows,
  computeAttendanceSummary,
  expandDateRange,
  formatUtcDateKey,
  getMonthDateRangeUtc,
  parseDateKeyToUtcDate,
  shiftDateKey,
} from "./attendance-helpers";

describe("Attendance domain helpers", () => {
  it("melakukan round-trip tanggal UTC tanpa pergeseran hari", () => {
    const dt = parseDateKeyToUtcDate("2026-12-07");
    expect(dt.getUTCFullYear()).toBe(2026);
    expect(dt.getUTCMonth()).toBe(11);
    expect(dt.getUTCDate()).toBe(7);
    expect(formatUtcDateKey(dt)).toBe("2026-12-07");
    expect(shiftDateKey("2026-12-07", -1)).toBe("2026-12-06");
    expect(shiftDateKey("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("mengekspansi rentang tanggal inklusif dan menolak rentang tidak valid", () => {
    expect(expandDateRange("2026-12-01", "2026-12-03")).toEqual([
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
    ]);
    expect(() => expandDateRange("2026-12-05", "2026-12-01")).toThrow();
    expect(() => expandDateRange("2026-01-01", "2026-02-15", 30)).toThrow();
  });

  it("menghitung rentang bulan UTC dengan benar", () => {
    const dec = getMonthDateRangeUtc("2026-12");
    expect(dec).not.toBeNull();
    expect(dec?.start.toISOString()).toBe("2026-12-01T00:00:00.000Z");
    expect(dec?.endExclusive.toISOString()).toBe("2027-01-01T00:00:00.000Z");
    expect(getMonthDateRangeUtc("ALL")).toBeNull();
  });

  it("menghitung ringkasan status kehadiran dan persentase hadir efektif", () => {
    const empty = computeAttendanceSummary([]);
    expect(empty.total).toBe(0);
    expect(empty.attendanceRate).toBeNull();

    const summary = computeAttendanceSummary([
      "PRESENT",
      "PRESENT",
      "LATE",
      "DISPENSATION",
      "SICK",
      "ABSENT",
    ]);
    expect(summary).toEqual({
      present: 2,
      sick: 1,
      permit: 0,
      absent: 1,
      late: 1,
      dispensation: 1,
      total: 6,
      attendanceRate: 67,
    });
  });

  it("menyusun rekap kelas terurut sesuai nomor absen lalu nama", () => {
    const rows = buildClassRecapRows(
      [
        {
          id: "e2",
          rollNumber: null,
          student: { id: "s2", fullName: "Bima", nis: "002", gender: "L" },
        },
        {
          id: "e1",
          rollNumber: 1,
          student: { id: "s1", fullName: "Alya", nis: "001", gender: "P" },
        },
      ],
      [
        { studentId: "s1", status: "PRESENT" },
        { studentId: "s1", status: "SICK" },
        { studentId: "s2", status: "ABSENT" },
      ]
    );

    expect(rows.map((r) => r.studentId)).toEqual(["s1", "s2"]);
    expect(rows[0].summary.attendanceRate).toBe(50);
    expect(rows[1].summary.absent).toBe(1);
    expect(rows[1].summary.attendanceRate).toBe(0);
  });
});
