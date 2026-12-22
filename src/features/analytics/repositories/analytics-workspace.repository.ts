import { isEarlyChildhoodScope } from "@/config/education-levels";
import { buildClassReportProgress } from "@/features/analytics/repositories/analytics-metrics.helper";
import {
  parseAiSettings,
  parseInsightData,
  queryAnalyticsMetricsData,
} from "@/features/analytics/repositories/analytics-workspace-query.helper";
import type {
  AnalyticsWorkspaceData,
  EwsInsightItem,
} from "@/features/analytics/types/analytics.types";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

export async function getAnalyticsWorkspaceData(args: {
  schoolId: string;
  classGroupId?: string;
  allowedClassGroupIds?: readonly string[] | null;
}): Promise<AnalyticsWorkspaceData> {
  const classWhere: Prisma.ClassGroupWhereInput = {
    schoolId: args.schoolId,
    academicYear: { status: "ACTIVE" },
    ...(args.allowedClassGroupIds ? { id: { in: [...args.allowedClassGroupIds] } } : {}),
  };

  const [school, activeTerm, classes] = await Promise.all([
    prisma.school.findUniqueOrThrow({
      where: { id: args.schoolId },
      select: { id: true, name: true, level: true, settings: true },
    }),
    prisma.term.findFirst({
      where: { schoolId: args.schoolId, status: "ACTIVE", academicYear: { status: "ACTIVE" } },
      orderBy: { startDate: "desc" },
      select: { id: true, name: true },
    }),
    prisma.classGroup.findMany({
      where: classWhere,
      orderBy: { name: "asc" },
      include: {
        gradeLevel: { select: { name: true, phase: true } },
        enrollments: { where: { status: "ACTIVE" }, select: { studentId: true } },
      },
    }),
  ]);

  const selectedClassId =
    args.classGroupId && classes.some((c) => c.id === args.classGroupId) ? args.classGroupId : "ALL";
  const scopedClassIds = selectedClassId === "ALL" ? classes.map((c) => c.id) : [selectedClassId];
  const scopedStudentIds = Array.from(
    new Set(classes.filter((c) => scopedClassIds.includes(c.id)).flatMap((c) => c.enrollments.map((e) => e.studentId)))
  );
  const isEarlyChildhood = isEarlyChildhoodScope(school.level, classes.at(0)?.gradeLevel.phase);

  const metrics = await queryAnalyticsMetricsData({
    schoolId: args.schoolId,
    activeTermId: activeTerm?.id,
    scopedClassIds,
    scopedStudentIds,
    filterByClassOrScope: Boolean(args.allowedClassGroupIds) || selectedClassId !== "ALL",
    isEarlyChildhood,
  });

  const rcStatusByStudent = new Map(metrics.rawReportCards.map((r) => [r.studentId, r.status]));
  const classReportProgress = buildClassReportProgress(
    classes
      .filter((c) => scopedClassIds.includes(c.id))
      .map((c) => ({
        id: c.id,
        name: c.name,
        gradeLevelName: c.gradeLevel.name,
        totalStudents: c.enrollments.length,
        reportStatuses: c.enrollments
          .map((e) => rcStatusByStudent.get(e.studentId))
          .filter((st): st is NonNullable<typeof st> => st !== undefined),
      }))
  );

  const totalReportCards = classReportProgress.reduce((s, c) => s + c.totalStudents, 0);
  const publishedReportCards = classReportProgress.reduce((s, c) => s + c.publishedCount, 0);
  const ewsInsights: EwsInsightItem[] = metrics.rawInsights.map((ins) => {
    const parsed = parseInsightData(ins.data);
    return {
      id: ins.id,
      studentId: ins.studentId,
      studentName: ins.student?.fullName ?? "Siswa",
      className: parsed.className,
      severity: ins.severity,
      status: ins.status,
      title: ins.title,
      explanation: ins.explanation,
      riskScore: parsed.riskScore,
      factors: parsed.factors,
      recommendations: parsed.recommendations,
      createdAt: ins.createdAt.toISOString().slice(0, 10),
    };
  });

  const aiCfg = parseAiSettings(school.settings);
  return {
    school: { id: school.id, name: school.name, level: school.level, isEarlyChildhood },
    activeTermName: activeTerm?.name ?? "Semester Aktif",
    classOptions: classes.map((c) => ({ id: c.id, name: c.name, gradeLevelName: c.gradeLevel.name })),
    selectedClassId,
    overview: {
      averageAttendanceRate: metrics.attMetrics.averageRate,
      totalStudentsEvaluated: scopedStudentIds.length,
      reportPublishedRate: totalReportCards > 0 ? Math.round((publishedReportCards / totalReportCards) * 100) : 0,
      totalReportCards,
      publishedReportCards,
      openHighEwsCount: ewsInsights.filter((i) => i.status === "OPEN" && i.severity === "HIGH").length,
      openMediumEwsCount: ewsInsights.filter((i) => i.status === "OPEN" && i.severity === "MEDIUM").length,
    },
    attendanceTrend: metrics.attMetrics.trend,
    attendanceRiskStudents: metrics.attMetrics.riskStudents,
    subjectDistribution: metrics.subObjMetrics.subjectDistribution,
    classReportProgress,
    weakObjectives: metrics.subObjMetrics.weakObjectives,
    ewsInsights,
    aiUsage: {
      monthCalls: metrics.aiMonthAgg._count.id,
      monthlyQuota: aiCfg.monthlyQuota,
      totalTokens: (metrics.aiMonthAgg._sum.tokensIn ?? 0) + (metrics.aiMonthAgg._sum.tokensOut ?? 0),
      aiEnabled: aiCfg.aiEnabled,
    },
  };
}
