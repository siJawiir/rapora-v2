import type {
  AttendanceDayPoint,
  AttendanceRiskStudent,
  ClassReportProgressItem,
  SubjectDistributionItem,
  WeakObjectiveItem,
} from "@/features/analytics/types/analytics.types";
import type { AttendanceStatus, ReportCardStatus } from "@/generated/prisma/client";

export interface RawAttendanceMetricRow {
  studentId: string;
  studentName: string;
  className: string;
  date: Date;
  status: AttendanceStatus;
}

export function buildAttendanceMetrics(rows: RawAttendanceMetricRow[]): {
  trend: AttendanceDayPoint[];
  riskStudents: AttendanceRiskStudent[];
  averageRate: number;
} {
  const byDay = new Map<
    string,
    { present: number; sick: number; permit: number; absent: number }
  >();
  const byStudent = new Map<
    string,
    { fullName: string; className: string; total: number; absent: number; sickOrPermit: number }
  >();

  for (const row of rows) {
    const dayKey = row.date.toISOString().slice(0, 10);
    const dayEntry = byDay.get(dayKey) ?? { present: 0, sick: 0, permit: 0, absent: 0 };
    const stEntry = byStudent.get(row.studentId) ?? {
      fullName: row.studentName,
      className: row.className,
      total: 0,
      absent: 0,
      sickOrPermit: 0,
    };

    stEntry.total += 1;
    if (row.status === "SICK") {
      dayEntry.sick += 1;
      stEntry.sickOrPermit += 1;
    } else if (row.status === "PERMIT") {
      dayEntry.permit += 1;
      stEntry.sickOrPermit += 1;
    } else if (row.status === "ABSENT") {
      dayEntry.absent += 1;
      stEntry.absent += 1;
    } else {
      dayEntry.present += 1;
    }

    byDay.set(dayKey, dayEntry);
    byStudent.set(row.studentId, stEntry);
  }

  const trend = Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, counts]) => {
      const total = counts.present + counts.sick + counts.permit + counts.absent;
      const ratePercent = total > 0 ? Math.round((counts.present / total) * 100) : 100;
      return {
        date,
        label: date.slice(5),
        ...counts,
        ratePercent,
      };
    });

  const totalDays = trend.reduce((s, d) => s + d.present + d.sick + d.permit + d.absent, 0);
  const totalPresent = trend.reduce((s, d) => s + d.present, 0);
  const averageRate = totalDays > 0 ? Math.round((totalPresent / totalDays) * 100) : 100;

  const riskStudents: AttendanceRiskStudent[] = Array.from(byStudent.entries())
    .map(([studentId, st]) => {
      const present = Math.max(0, st.total - st.absent - st.sickOrPermit);
      const presentRatePercent = st.total > 0 ? Math.round((present / st.total) * 100) : 100;
      return {
        studentId,
        fullName: st.fullName,
        className: st.className,
        absentCount: st.absent,
        sickOrPermitCount: st.sickOrPermit,
        presentRatePercent,
      };
    })
    .filter((s) => s.absentCount > 0 || s.presentRatePercent < 90)
    .sort((a, b) => b.absentCount - a.absentCount || a.presentRatePercent - b.presentRatePercent)
    .slice(0, 6);

  return { trend, riskStudents, averageRate };
}

export interface RawScoreMetricRow {
  subjectId: string;
  subjectName: string;
  numericScore: number | null;
  qualitative: string | null;
  kktp: number | null;
  objectiveLinks: {
    objectiveId: string;
    code: string;
    description: string;
    gradeLevelName: string;
  }[];
}

export function buildSubjectAndObjectiveMetrics(
  rows: RawScoreMetricRow[],
  isEarlyChildhood: boolean
): {
  subjectDistribution: SubjectDistributionItem[];
  weakObjectives: WeakObjectiveItem[];
} {
  const bySubject = new Map<
    string,
    {
      subjectName: string;
      totalScores: number;
      numericSum: number;
      numericCount: number;
      belowKktpCount: number;
      bbCount: number;
      mbCount: number;
      bshCount: number;
      bsbCount: number;
    }
  >();

  const byObjective = new Map<
    string,
    {
      code: string;
      description: string;
      subjectName: string;
      gradeLevelName: string;
      totalRatedCount: number;
      belowThresholdCount: number;
    }
  >();

  for (const row of rows) {
    const sub = bySubject.get(row.subjectId) ?? {
      subjectName: row.subjectName,
      totalScores: 0,
      numericSum: 0,
      numericCount: 0,
      belowKktpCount: 0,
      bbCount: 0,
      mbCount: 0,
      bshCount: 0,
      bsbCount: 0,
    };

    sub.totalScores += 1;
    let isStruggling = false;

    if (row.qualitative === "BB") {
      sub.bbCount += 1;
      isStruggling = true;
    } else if (row.qualitative === "MB") {
      sub.mbCount += 1;
    } else if (row.qualitative === "BSH") {
      sub.bshCount += 1;
    } else if (row.qualitative === "BSB") {
      sub.bsbCount += 1;
    }

    if (row.numericScore !== null) {
      sub.numericSum += row.numericScore;
      sub.numericCount += 1;
      const threshold = row.kktp ?? 70;
      if (row.numericScore < threshold) {
        sub.belowKktpCount += 1;
        if (!isEarlyChildhood) isStruggling = true;
      }
    }

    bySubject.set(row.subjectId, sub);

    for (const link of row.objectiveLinks) {
      const obj = byObjective.get(link.objectiveId) ?? {
        code: link.code,
        description: link.description,
        subjectName: row.subjectName,
        gradeLevelName: link.gradeLevelName,
        totalRatedCount: 0,
        belowThresholdCount: 0,
      };
      obj.totalRatedCount += 1;
      if (isStruggling) obj.belowThresholdCount += 1;
      byObjective.set(link.objectiveId, obj);
    }
  }

  const subjectDistribution: SubjectDistributionItem[] = Array.from(bySubject.entries())
    .map(([subjectId, s]) => ({
      subjectId,
      subjectName: s.subjectName,
      totalScores: s.totalScores,
      averageScore:
        s.numericCount > 0 ? Math.round((s.numericSum / s.numericCount) * 10) / 10 : null,
      belowKktpCount: s.belowKktpCount,
      bbCount: s.bbCount,
      mbCount: s.mbCount,
      bshCount: s.bshCount,
      bsbCount: s.bsbCount,
    }))
    .sort((a, b) => b.totalScores - a.totalScores);

  const weakObjectives: WeakObjectiveItem[] = Array.from(byObjective.entries())
    .filter(([, obj]) => obj.totalRatedCount > 0 && obj.belowThresholdCount > 0)
    .map(([objectiveId, obj]) => ({
      objectiveId,
      code: obj.code,
      description: obj.description,
      subjectName: obj.subjectName,
      gradeLevelName: obj.gradeLevelName,
      belowThresholdCount: obj.belowThresholdCount,
      totalRatedCount: obj.totalRatedCount,
      strugglingRatePercent: Math.round((obj.belowThresholdCount / obj.totalRatedCount) * 100),
    }))
    .sort((a, b) => b.strugglingRatePercent - a.strugglingRatePercent)
    .slice(0, 5);

  return { subjectDistribution, weakObjectives };
}

export function buildClassReportProgress(
  classes: {
    id: string;
    name: string;
    gradeLevelName: string;
    totalStudents: number;
    reportStatuses: ReportCardStatus[];
  }[]
): ClassReportProgressItem[] {
  return classes.map((cg) => ({
    classGroupId: cg.id,
    className: cg.name,
    gradeLevelName: cg.gradeLevelName,
    totalStudents: cg.totalStudents,
    draftCount: cg.reportStatuses.filter((s) => s === "DRAFT").length,
    inReviewCount: cg.reportStatuses.filter(
      (s) => s === "IN_REVIEW" || s === "REVISION_REQUESTED"
    ).length,
    submittedCount: cg.reportStatuses.filter((s) => s === "SUBMITTED").length,
    approvedCount: cg.reportStatuses.filter((s) => s === "APPROVED").length,
    publishedCount: cg.reportStatuses.filter((s) => s === "PUBLISHED").length,
  }));
}
