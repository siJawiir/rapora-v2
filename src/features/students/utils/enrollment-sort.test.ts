import { describe, expect, it } from "vitest";
import { sortStudentEnrollments } from "@/features/students/utils/enrollment-sort";

describe("sortStudentEnrollments", () => {
  it("menempatkan rombel ACTIVE paling atas meskipun tanggal masuknya lebih lama", () => {
    const items = [
      {
        id: "old-completed-newer-ts",
        status: "COMPLETED",
        joinedAt: new Date("2026-12-01T00:00:00Z"),
        academicYear: { startYear: 2025, status: "CLOSED" },
      },
      {
        id: "active-current",
        status: "ACTIVE",
        joinedAt: new Date("2026-07-15T00:00:00Z"),
        academicYear: { startYear: 2026, status: "ACTIVE" },
      },
      {
        id: "moved-2026",
        status: "MOVED",
        joinedAt: new Date("2026-09-01T00:00:00Z"),
        academicYear: { startYear: 2026, status: "ACTIVE" },
      },
    ];

    const sorted = sortStudentEnrollments(items);
    expect(sorted.map((item) => item.id)).toEqual([
      "active-current",
      "moved-2026",
      "old-completed-newer-ts",
    ]);
  });

  it("mengurutkan riwayat non-aktif berdasarkan tahun ajaran terbaru lalu tanggal masuk terbaru", () => {
    const items = [
      {
        id: "2023-completed",
        status: "COMPLETED",
        joinedAt: new Date("2023-07-10T00:00:00Z"),
        academicYear: { startYear: 2023, status: "CLOSED" },
      },
      {
        id: "2025-completed",
        status: "COMPLETED",
        joinedAt: new Date("2025-07-10T00:00:00Z"),
        academicYear: { startYear: 2025, status: "CLOSED" },
      },
      {
        id: "2024-completed",
        status: "COMPLETED",
        joinedAt: new Date("2024-07-10T00:00:00Z"),
        academicYear: { startYear: 2024, status: "CLOSED" },
      },
    ];

    const sorted = sortStudentEnrollments(items);
    expect(sorted.map((item) => item.id)).toEqual([
      "2025-completed",
      "2024-completed",
      "2023-completed",
    ]);
  });
});
