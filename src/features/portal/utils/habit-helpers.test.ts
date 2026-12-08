import { describe, expect, it } from "vitest";
import {
  computeHabitWeeklySummary,
  computePortalAttendanceStats,
  getLastNDaysKeys,
} from "./habit-helpers";

describe("Portal habit & attendance helpers", () => {
  it("menghasilkan rentang 7 hari terakhir berurutan", () => {
    expect(getLastNDaysKeys("2026-12-07", 3)).toEqual([
      "2026-12-05",
      "2026-12-06",
      "2026-12-07",
    ]);
  });

  it("menghitung capaian kebiasaan mingguan berdasarkan log yang dicentang", () => {
    const keys = getLastNDaysKeys("2026-12-07", 2); // 2 hari * 7 = 14 kemungkinan
    const summary = computeHabitWeeklySummary(
      [
        { date: "2026-12-06", done: true },
        { date: "2026-12-06", done: true },
        { date: "2026-12-07", done: true },
        { date: "2026-12-07", done: false },
        { date: "2026-11-30", done: true }, // di luar rentang
      ],
      keys
    );
    expect(summary).toEqual({
      completedChecks: 3,
      possibleChecks: 14,
      percent: 21,
      activeDays: 2,
    });
  });

  it("menghitung ringkasan kehadiran siswa di portal", () => {
    expect(
      computePortalAttendanceStats([
        { status: "PRESENT" },
        { status: "LATE" },
        { status: "SICK" },
        { status: "ABSENT" },
      ])
    ).toEqual({
      present: 1,
      sick: 1,
      permit: 0,
      absent: 1,
      late: 1,
      total: 4,
      rate: 50,
    });
  });
});
