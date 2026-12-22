import type {
  AttendanceDayPoint,
  AttendanceRiskStudent,
  SubjectDistributionItem,
  WeakObjectiveItem,
} from "@/features/analytics/types/analytics.types";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

interface RawSubjectAggRow {
  subject_id: string;
  subject_name: string;
  total_scores: bigint | number;
  avg_score: number | null;
  below_kktp_count: bigint | number;
  bb_count: bigint | number;
  mb_count: bigint | number;
  bsh_count: bigint | number;
  bsb_count: bigint | number;
}

interface RawWeakObjAggRow {
  objective_id: string;
  code: string;
  description: string;
  subject_name: string;
  grade_level_name: string;
  total_rated: bigint | number;
  below_threshold: bigint | number;
}

export async function queryAttendanceAggregates(args: {
  schoolId: string;
  scopedClassIds: string[];
  thirtyDaysAgo: Date;
}): Promise<{
  trend: AttendanceDayPoint[];
  riskStudents: AttendanceRiskStudent[];
  averageRate: number;
}> {
  if (args.scopedClassIds.length === 0) {
    return { trend: [], riskStudents: [], averageRate: 100 };
  }

  const baseWhere: Prisma.AttendanceWhereInput = {
    schoolId: args.schoolId,
    date: { gte: args.thirtyDaysAgo },
    enrollment: { classGroupId: { in: args.scopedClassIds } },
  };

  const [dayGroups, studentGroups] = await Promise.all([
    prisma.attendance.groupBy({
      by: ["date", "status"],
      where: baseWhere,
      _count: { _all: true },
    }),
    prisma.attendance.groupBy({
      by: ["studentId", "status"],
      where: baseWhere,
      _count: { _all: true },
    }),
  ]);

  const byDay = new Map<string, { present: number; sick: number; permit: number; absent: number }>();
  for (const row of dayGroups) {
    const key = row.date.toISOString().slice(0, 10);
    const cur = byDay.get(key) ?? { present: 0, sick: 0, permit: 0, absent: 0 };
    const count = row._count._all;
    if (row.status === "SICK") cur.sick += count;
    else if (row.status === "PERMIT") cur.permit += count;
    else if (row.status === "ABSENT") cur.absent += count;
    else cur.present += count;
    byDay.set(key, cur);
  }

  const trend = Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, c]) => {
      const total = c.present + c.sick + c.permit + c.absent;
      return {
        date,
        label: date.slice(5),
        ...c,
        ratePercent: total > 0 ? Math.round((c.present / total) * 100) : 100,
      };
    });

  const totalDays = trend.reduce((s, d) => s + d.present + d.sick + d.permit + d.absent, 0);
  const totalPresent = trend.reduce((s, d) => s + d.present, 0);
  const averageRate = totalDays > 0 ? Math.round((totalPresent / totalDays) * 100) : 100;

  const byStudent = new Map<string, { total: number; absent: number; sickOrPermit: number }>();
  for (const row of studentGroups) {
    const cur = byStudent.get(row.studentId) ?? { total: 0, absent: 0, sickOrPermit: 0 };
    const count = row._count._all;
    cur.total += count;
    if (row.status === "ABSENT") cur.absent += count;
    else if (row.status === "SICK" || row.status === "PERMIT") cur.sickOrPermit += count;
    byStudent.set(row.studentId, cur);
  }

  const topRisk = Array.from(byStudent.entries())
    .map(([studentId, st]) => {
      const present = Math.max(0, st.total - st.absent - st.sickOrPermit);
      const presentRatePercent = st.total > 0 ? Math.round((present / st.total) * 100) : 100;
      return { studentId, ...st, presentRatePercent };
    })
    .filter((s) => s.absent > 0 || s.presentRatePercent < 90)
    .sort((a, b) => b.absent - a.absent || a.presentRatePercent - b.presentRatePercent)
    .slice(0, 6);

  if (topRisk.length === 0) return { trend, riskStudents: [], averageRate };

  const enrollments = await prisma.enrollment.findMany({
    where: {
      schoolId: args.schoolId,
      studentId: { in: topRisk.map((r) => r.studentId) },
      classGroupId: { in: args.scopedClassIds },
      status: "ACTIVE",
    },
    select: {
      studentId: true,
      student: { select: { fullName: true } },
      classGroup: { select: { name: true } },
    },
  });
  const infoMap = new Map(enrollments.map((e) => [e.studentId, e]));

  const riskStudents: AttendanceRiskStudent[] = topRisk.map((r) => ({
    studentId: r.studentId,
    fullName: infoMap.get(r.studentId)?.student.fullName ?? "Siswa",
    className: infoMap.get(r.studentId)?.classGroup.name ?? "—",
    absentCount: r.absent,
    sickOrPermitCount: r.sickOrPermit,
    presentRatePercent: r.presentRatePercent,
  }));

  return { trend, riskStudents, averageRate };
}

export async function querySubjectAndObjectiveAggregates(args: {
  schoolId: string;
  activeTermId: string | undefined;
  scopedClassIds: string[];
  isEarlyChildhood: boolean;
}): Promise<{
  subjectDistribution: SubjectDistributionItem[];
  weakObjectives: WeakObjectiveItem[];
}> {
  if (args.scopedClassIds.length === 0) {
    return { subjectDistribution: [], weakObjectives: [] };
  }

  const classIdParams = args.scopedClassIds.map((id) => Prisma.sql`${id}::uuid`);
  const termFilter = args.activeTermId
    ? Prisma.sql`AND a."termId" = ${args.activeTermId}::uuid`
    : Prisma.empty;
  const struggleCond = args.isEarlyChildhood
    ? Prisma.sql`s.qualitative = 'BB'`
    : Prisma.sql`(s.qualitative = 'BB' OR (s.score IS NOT NULL AND s.score < COALESCE(gs.kkm, 70)))`;

  const [subjectRows, objRows] = await Promise.all([
    prisma.$queryRaw<RawSubjectAggRow[]>`
      SELECT
        sub.id::text AS subject_id,
        sub.name AS subject_name,
        COUNT(*)::bigint AS total_scores,
        ROUND(AVG(s.score)::numeric, 1)::float8 AS avg_score,
        COUNT(*) FILTER (WHERE s.score IS NOT NULL AND s.score < COALESCE(gs.kkm, 70))::bigint AS below_kktp_count,
        COUNT(*) FILTER (WHERE s.qualitative = 'BB')::bigint AS bb_count,
        COUNT(*) FILTER (WHERE s.qualitative = 'MB')::bigint AS mb_count,
        COUNT(*) FILTER (WHERE s.qualitative = 'BSH')::bigint AS bsh_count,
        COUNT(*) FILTER (WHERE s.qualitative = 'BSB')::bigint AS bsb_count
      FROM assessment_scores s
      JOIN assessments a ON a.id = s."assessmentId"
      JOIN teaching_assignments ta ON ta.id = a."teachingAssignmentId"
      JOIN subjects sub ON sub.id = ta."subjectId"
      JOIN class_groups cg ON cg.id = ta."classGroupId"
      LEFT JOIN grade_subjects gs
        ON gs."academicYearId" = ta."academicYearId"
       AND gs."gradeLevelId" = cg."gradeLevelId"
       AND gs."subjectId" = ta."subjectId"
      WHERE a."schoolId" = ${args.schoolId}::uuid
        AND ta."classGroupId" IN (${Prisma.join(classIdParams)})
        ${termFilter}
      GROUP BY sub.id, sub.name
      ORDER BY COUNT(*) DESC
    `,
    prisma.$queryRaw<RawWeakObjAggRow[]>`
      SELECT
        lo.id::text AS objective_id,
        lo.code AS code,
        lo.description AS description,
        sub.name AS subject_name,
        gl.name AS grade_level_name,
        COUNT(*)::bigint AS total_rated,
        COUNT(*) FILTER (WHERE ${struggleCond})::bigint AS below_threshold
      FROM assessment_scores s
      JOIN assessments a ON a.id = s."assessmentId"
      JOIN assessment_objectives ao ON ao."assessmentId" = a.id
      JOIN learning_objectives lo ON lo.id = ao."learningObjectiveId"
      JOIN teaching_assignments ta ON ta.id = a."teachingAssignmentId"
      JOIN subjects sub ON sub.id = ta."subjectId"
      JOIN class_groups cg ON cg.id = ta."classGroupId"
      JOIN grade_levels gl ON gl.id = cg."gradeLevelId"
      LEFT JOIN grade_subjects gs
        ON gs."academicYearId" = ta."academicYearId"
       AND gs."gradeLevelId" = cg."gradeLevelId"
       AND gs."subjectId" = ta."subjectId"
      WHERE a."schoolId" = ${args.schoolId}::uuid
        AND ta."classGroupId" IN (${Prisma.join(classIdParams)})
        ${termFilter}
      GROUP BY lo.id, lo.code, lo.description, sub.name, gl.name
      HAVING COUNT(*) FILTER (WHERE ${struggleCond}) > 0
      ORDER BY (COUNT(*) FILTER (WHERE ${struggleCond})::float8 / GREATEST(1, COUNT(*))) DESC
      LIMIT 5
    `,
  ]);

  return {
    subjectDistribution: subjectRows.map((r) => ({
      subjectId: r.subject_id,
      subjectName: r.subject_name,
      totalScores: Number(r.total_scores),
      averageScore: r.avg_score,
      belowKktpCount: Number(r.below_kktp_count),
      bbCount: Number(r.bb_count),
      mbCount: Number(r.mb_count),
      bshCount: Number(r.bsh_count),
      bsbCount: Number(r.bsb_count),
    })),
    weakObjectives: objRows.map((r) => {
      const total = Number(r.total_rated);
      const below = Number(r.below_threshold);
      return {
        objectiveId: r.objective_id,
        code: r.code,
        description: r.description,
        subjectName: r.subject_name,
        gradeLevelName: r.grade_level_name,
        belowThresholdCount: below,
        totalRatedCount: total,
        strugglingRatePercent: total > 0 ? Math.round((below / total) * 100) : 0,
      };
    }),
  };
}
