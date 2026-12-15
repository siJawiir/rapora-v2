import { describe, expect, it } from "vitest";
import {
  buildDocumentCode,
  evaluatePromotionCandidate,
  suggestNextGradeLevel,
} from "@/features/graduation/utils/promotion-engine";
import type { GradeLevelOption } from "@/features/graduation/types/graduation.types";

describe("evaluatePromotionCandidate", () => {
  it("mengusulkan naik kelas tanpa catatan diskusi untuk siswa PAUD normal", () => {
    const result = evaluatePromotionCandidate({
      isEarlyChildhood: true,
      attendancePercent: 94,
      averageScore: 3.5,
      belowKktpCount: 0,
      predicates: ["BSH", "BSB", "BSH", "BSH"],
      minAttendancePercent: 85,
      maxBelowKktp: 2,
    });

    expect(result.proposed).toBe("PROMOTED");
    expect(result.needsDiscussion).toBe(false);
    expect(result.reasons).toHaveLength(0);
  });

  it("menandai perlu pembahasan rapat untuk siswa PAUD dengan kehadiran rendah atau mayoritas BB", () => {
    const result = evaluatePromotionCandidate({
      isEarlyChildhood: true,
      attendancePercent: 72,
      averageScore: 1.5,
      belowKktpCount: 0,
      predicates: ["BB", "BB", "BB", "MB"],
      minAttendancePercent: 85,
      maxBelowKktp: 2,
    });

    expect(result.proposed).toBe("PROMOTED");
    expect(result.needsDiscussion).toBe(true);
    expect(result.reasons).toHaveLength(2);
  });

  it("menandai perlu pembahasan rapat untuk siswa SD-SMA dengan mapel di bawah KKTP melebihi batas", () => {
    const result = evaluatePromotionCandidate({
      isEarlyChildhood: false,
      attendancePercent: 92,
      averageScore: 71,
      belowKktpCount: 3,
      predicates: ["C", "C", "D"],
      minAttendancePercent: 85,
      maxBelowKktp: 2,
    });

    expect(result.proposed).toBe("PROMOTED");
    expect(result.needsDiscussion).toBe(true);
    expect(result.reasons[0]).toContain("3 mata pelajaran");
  });
});

describe("suggestNextGradeLevel & buildDocumentCode", () => {
  const levels: GradeLevelOption[] = [
    { id: "a", name: "TK A", numericLevel: 1, phase: "FONDASI", isFinal: false, order: 1 },
    { id: "b", name: "TK B", numericLevel: 2, phase: "FONDASI", isFinal: true, order: 2 },
  ];

  it("memilih tingkat kelas berikutnya yang terdekat", () => {
    const next = suggestNextGradeLevel(1, levels);
    expect(next?.id).toBe("b");
    expect(suggestNextGradeLevel(2, levels)).toBeNull();
  });

  it("membentuk kode verifikasi dokumen yang konsisten", () => {
    expect(buildDocumentCode("STTB", 2026, "019a-bc12-ef")).toBe("STTB-2026-019ABC");
  });
});
