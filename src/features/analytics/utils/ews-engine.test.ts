import { describe, expect, it } from "vitest";
import {
  buildFallbackAssistantReply,
  evaluateStudentRisk,
} from "@/features/analytics/utils/ews-engine";

describe("ews-engine", () => {
  it("flags PAUD students with frequent absences and dominant BB ratings as HIGH", () => {
    const res = evaluateStudentRisk({
      isEarlyChildhood: true,
      attendanceTotal: 10,
      absentCount: 4,
      sickOrPermitCount: 0,
      totalAssessments: 8,
      bbCount: 4,
      belowKktpCount: 0,
      behaviorAlertCount: 1,
    });

    expect(res.severity).toBe("HIGH");
    expect(res.riskScore).toBeGreaterThanOrEqual(80);
    expect(res.factors.length).toBeGreaterThanOrEqual(2);
  });

  it("flags K-12 students below KKTP and with behavior alerts as MEDIUM or HIGH", () => {
    const res = evaluateStudentRisk({
      isEarlyChildhood: false,
      attendanceTotal: 20,
      absentCount: 1,
      sickOrPermitCount: 1,
      totalAssessments: 10,
      bbCount: 0,
      belowKktpCount: 3,
      behaviorAlertCount: 2,
    });

    expect(res.severity).toBe("HIGH");
    expect(res.recommendations.length).toBeGreaterThanOrEqual(2);
  });

  it("evaluates thriving students as LOW risk", () => {
    const res = evaluateStudentRisk({
      isEarlyChildhood: true,
      attendanceTotal: 20,
      absentCount: 0,
      sickOrPermitCount: 1,
      totalAssessments: 12,
      bbCount: 0,
      belowKktpCount: 0,
      behaviorAlertCount: 0,
    });

    expect(res.severity).toBe("LOW");
    expect(res.riskScore).toBe(0);
  });

  it("builds deterministic assistant fallback reply from aggregated snapshot", () => {
    const reply = buildFallbackAssistantReply("Bagaimana kehadiran minggu ini?", {
      isEarlyChildhood: true,
      averageAttendanceRate: 94,
      openHighEws: 2,
      openMediumEws: 3,
      subjectDistribution: [],
      classReportProgress: [],
      weakObjectives: [
        {
          objectiveId: "obj-1",
          code: "NABP-01",
          description: "Mengenal nilai kebaikan",
          subjectName: "Nilai Agama & Budi Pekerti",
          gradeLevelName: "TK A",
          belowThresholdCount: 4,
          totalRatedCount: 10,
          strugglingRatePercent: 40,
        },
      ],
    });

    expect(reply.usedAi).toBe(false);
    expect(reply.highlights.length).toBeGreaterThanOrEqual(3);
    expect(reply.answer).toContain("94%");
  });
});
