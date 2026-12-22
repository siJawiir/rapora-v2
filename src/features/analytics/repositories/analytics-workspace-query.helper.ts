import {
  buildAttendanceMetrics,
  buildSubjectAndObjectiveMetrics,
  type RawAttendanceMetricRow,
  type RawScoreMetricRow,
} from "@/features/analytics/repositories/analytics-metrics.helper";
import type {
  AttendanceDayPoint,
  AttendanceRiskStudent,
  SubjectDistributionItem,
  WeakObjectiveItem,
} from "@/features/analytics/types/analytics.types";
import type {
  InsightStatus,
  Prisma,
  ReportCardStatus,
  Severity,
} from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

export interface AnalyticsMetricsQueryResult {
  attMetrics: {
    trend: AttendanceDayPoint[];
    riskStudents: AttendanceRiskStudent[];
    averageRate: number;
  };
  subObjMetrics: {
    subjectDistribution: SubjectDistributionItem[];
    weakObjectives: WeakObjectiveItem[];
  };
  rawReportCards: { studentId: string; status: ReportCardStatus }[];
  rawInsights: {
    id: string;
    studentId: string | null;
    severity: Severity;
    status: InsightStatus;
    title: string;
    explanation: string;
    data: Prisma.JsonValue;
    createdAt: Date;
    student: { fullName: string } | null;
  }[];
  aiMonthAgg: {
    _count: { id: number };
    _sum: { tokensIn: number | null; tokensOut: number | null };
  };
}

export function parseInsightData(raw: Prisma.JsonValue): {
  riskScore: number;
  className: string;
  factors: string[];
  recommendations: string[];
} {
  const obj = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const parseArr = (val: unknown): string[] =>
    Array.isArray(val) ? val.filter((v): v is string => typeof v === "string") : [];
  return {
    riskScore: typeof obj.riskScore === "number" ? obj.riskScore : 50,
    className: typeof obj.className === "string" ? obj.className : "—",
    factors: parseArr(obj.factors),
    recommendations: parseArr(obj.recommendations),
  };
}

export function parseAiSettings(raw: Prisma.JsonValue): {
  aiEnabled: boolean;
  monthlyQuota: number;
} {
  const obj = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  return {
    aiEnabled: obj.aiEnabled !== false,
    monthlyQuota: typeof obj.aiMonthlyQuota === "number" ? obj.aiMonthlyQuota : 500,
  };
}

export async function queryAnalyticsMetricsData(args: {
  schoolId: string;
  activeTermId: string | undefined;
  scopedClassIds: string[];
  scopedStudentIds: string[];
  filterByClassOrScope: boolean;
  isEarlyChildhood: boolean;
}): Promise<AnalyticsMetricsQueryResult> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400_000);
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const [rawAttendances, rawScores, rawReportCards, rawInsights, aiMonthAgg] =
    await Promise.all([
      args.scopedClassIds.length > 0
        ? prisma.attendance.findMany({
            where: {
              schoolId: args.schoolId,
              date: { gte: thirtyDaysAgo },
              enrollment: { classGroupId: { in: args.scopedClassIds } },
            },
            include: {
              student: { select: { fullName: true } },
              enrollment: { include: { classGroup: { select: { name: true } } } },
            },
          })
        : Promise.resolve([]),
      args.scopedClassIds.length > 0
        ? prisma.assessmentScore.findMany({
            where: {
              assessment: {
                schoolId: args.schoolId,
                ...(args.activeTermId ? { termId: args.activeTermId } : {}),
                teachingAssignment: { classGroupId: { in: args.scopedClassIds } },
              },
            },
            include: {
              assessment: {
                include: {
                  teachingAssignment: {
                    include: {
                      subject: { select: { id: true, name: true } },
                      classGroup: { include: { gradeLevel: { select: { name: true } } } },
                    },
                  },
                  objectives: {
                    include: {
                      learningObjective: { select: { id: true, code: true, description: true } },
                    },
                  },
                },
              },
            },
          })
        : Promise.resolve([]),
      args.scopedStudentIds.length > 0
        ? prisma.reportCard.findMany({
            where: {
              schoolId: args.schoolId,
              studentId: { in: args.scopedStudentIds },
              ...(args.activeTermId ? { reportPeriod: { termId: args.activeTermId } } : {}),
            },
            select: { studentId: true, status: true },
          })
        : Promise.resolve([]),
      prisma.aiInsight.findMany({
        where: {
          schoolId: args.schoolId,
          type: "EARLY_WARNING",
          ...(args.filterByClassOrScope ? { studentId: { in: args.scopedStudentIds } } : {}),
        },
        include: { student: { select: { fullName: true } } },
        orderBy: [{ status: "asc" }, { severity: "desc" }, { createdAt: "desc" }],
        take: 100,
      }),
      prisma.aiGeneration.aggregate({
        where: { schoolId: args.schoolId, createdAt: { gte: monthStart } },
        _count: { id: true },
        _sum: { tokensIn: true, tokensOut: true },
      }),
    ]);

  const attRows: RawAttendanceMetricRow[] = rawAttendances.map((a) => ({
    studentId: a.studentId,
    studentName: a.student.fullName,
    className: a.enrollment.classGroup.name,
    date: a.date,
    status: a.status,
  }));

  const scoreRows: RawScoreMetricRow[] = rawScores.map((s) => ({
    subjectId: s.assessment.teachingAssignment.subject.id,
    subjectName: s.assessment.teachingAssignment.subject.name,
    numericScore: s.score !== null ? Number(s.score) : null,
    qualitative: s.qualitative,
    kktp: null,
    objectiveLinks: s.assessment.objectives.map((o) => ({
      objectiveId: o.learningObjective.id,
      code: o.learningObjective.code,
      description: o.learningObjective.description,
      gradeLevelName: s.assessment.teachingAssignment.classGroup.gradeLevel.name,
    })),
  }));

  return {
    attMetrics: buildAttendanceMetrics(attRows),
    subObjMetrics: buildSubjectAndObjectiveMetrics(scoreRows, args.isEarlyChildhood),
    rawReportCards,
    rawInsights,
    aiMonthAgg,
  };
}
