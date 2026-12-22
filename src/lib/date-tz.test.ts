import { describe, expect, it } from "vitest";
import {
  formatDateInTz,
  getTodayDateKeyInTz,
  parseDateKeyToUtc,
} from "./date-tz";

describe("date-tz utilities", () => {
  it("computes WIB date key correctly around UTC midnight boundary", () => {
    // 2026-12-21T18:30:00Z === 2026-12-22 01:30 WIB
    const instant = new Date("2026-12-21T18:30:00.000Z");
    expect(getTodayDateKeyInTz("Asia/Jakarta", instant)).toBe("2026-12-22");
    expect(getTodayDateKeyInTz("UTC", instant)).toBe("2026-12-21");
  });

  it("parses YYYY-MM-DD to exact UTC midnight Date", () => {
    const parsed = parseDateKeyToUtc("2026-07-15");
    expect(parsed.toISOString()).toBe("2026-07-15T00:00:00.000Z");
  });

  it("formats dates in Indonesian locale within target timezone", () => {
    const instant = new Date("2026-12-21T18:30:00.000Z");
    expect(formatDateInTz(instant, "dd MMMM yyyy", "Asia/Jakarta")).toBe(
      "22 Desember 2026"
    );
  });

  it("rejects malformed date keys", () => {
    expect(() => parseDateKeyToUtc("15-07-2026")).toThrow();
  });
});
