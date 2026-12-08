import { fetchClassReportDetails } from "@/features/report-cards/repositories/report-class-details.repository";
import type {
  MyTeachingSubmissionItem,
  ReportCardsWorkspaceData,
  ReportClassOption,
  ReportPeriodOption,
} from "@/features/report-cards/types/report-card.types";
import { prisma } from "@/server/db/prisma";

function toPeriodOption(p: {
  id: string;
  termId: string;
  type: "MID_TERM" | "END_TERM" | "END_YEAR";
  name: string;
  inputStart: Date;
  inputEnd: Date;
  issueDate: Date;
  issuePlace: string;
  status: "DRAFT" | "OPEN" | "LOCKED" | "PUBLISHED" | "ARCHIVED";
}): ReportPeriodOption {
  return {
    id: p.id,
    termId: p.termId,
    type: p.type,
    name: p.name,
    inputStart: p.inputStart.toISOString().slice(0, 10),
    inputEnd: p.inputEnd.toISOString().slice(0, 10),
    issueDate: p.issueDate.toISOString().slice(0, 10),
    issuePlace: p.issuePlace,
    status: p.status,
  };
}

async function fetchAccessibleClassOptions(args: {
  schoolId: string;
  academicYearId: string;
  periodId: string | null;
  homeroomIds: readonly string[];
  canReadAll: boolean;
}): Promise<ReportClassOption[]> {
  if (!args.canReadAll && args.homeroomIds.length === 0) return [];

  const homeroomSet = new Set(args.homeroomIds);
  const rawClasses = await prisma.classGroup.findMany({
    where: args.canReadAll
      ? { schoolId: args.schoolId, academicYearId: args.academicYearId }
      : {
          schoolId: args.schoolId,
          academicYearId: args.academicYearId,
          id: { in: [...args.homeroomIds] },
        },
    include: {
      gradeLevel: { select: { id: true, name: true, phase: true, order: true } },
      homeroomStaff: { select: { fullName: true } },
      _count: { select: { enrollments: { where: { status: "ACTIVE" } } } },
    },
    orderBy: [{ gradeLevel: { order: "asc" } }, { name: "asc" }],
  });

  const statsMap = new Map<string, { compiled: number; published: number }>();
  if (args.periodId && rawClasses.length > 0) {
    const grouped = await prisma.reportCard.groupBy({
      by: ["classGroupId", "status"],
      where: {
        schoolId: args.schoolId,
        reportPeriodId: args.periodId,
        classGroupId: { in: rawClasses.map((c) => c.id) },
      },
      _count: { _all: true },
    });
    for (const row of grouped) {
      const cur = statsMap.get(row.classGroupId) ?? { compiled: 0, published: 0 };
      cur.compiled += row._count._all;
      if (row.status === "PUBLISHED") cur.published += row._count._all;
      statsMap.set(row.classGroupId, cur);
    }
  }

  return rawClasses
    .map((cg) => {
      const st = statsMap.get(cg.id) ?? { compiled: 0, published: 0 };
      return {
        id: cg.id,
        name: cg.name,
        gradeLevelId: cg.gradeLevel.id,
        gradeLevelName: cg.gradeLevel.name,
        gradeOrder: cg.gradeLevel.order,
        phase: cg.gradeLevel.phase,
        homeroomStaffName: cg.homeroomStaff?.fullName ?? null,
        isHomeroom: homeroomSet.has(cg.id),
        studentCount: cg._count.enrollments,
        compiledCount: st.compiled,
        publishedCount: st.published,
      };
    })
    .sort((a, b) => {
      if (a.isHomeroom !== b.isHomeroom) return a.isHomeroom ? -1 : 1;
      if (a.gradeOrder !== b.gradeOrder) return a.gradeOrder - b.gradeOrder;
      return a.name.localeCompare(b.name, "id");
    });
}

async function fetchMyOtherClassSubmissions(args: {
  schoolId: string;
  academicYearId: string;
  termId: string;
  periodId: string;
  staffId: string;
  excludeClassIds: readonly string[];
}): Promise<MyTeachingSubmissionItem[]> {
  const rows = await prisma.teachingAssignment.findMany({
    where: {
      schoolId: args.schoolId,
      academicYearId: args.academicYearId,
      staffId: args.staffId,
      ...(args.excludeClassIds.length > 0
        ? { classGroupId: { notIn: [...args.excludeClassIds] } }
        : {}),
    },
    include: {
      classGroup: { select: { id: true, name: true } },
      subject: { select: { name: true } },
      subjectSubmissions: { where: { reportPeriodId: args.periodId }, take: 1 },
      _count: { select: { assessments: { where: { termId: args.termId } } } },
    },
    orderBy: [{ classGroup: { name: "asc" } }, { subject: { name: "asc" } }],
  });

  return rows.map((ta) => ({
    teachingAssignmentId: ta.id,
    classGroupId: ta.classGroup.id,
    classGroupName: ta.classGroup.name,
    subjectName: ta.subject.name,
    assessmentCount: ta._count.assessments,
    submissionStatus: ta.subjectSubmissions.at(0)?.status ?? "NOT_STARTED",
  }));
}

export async function getReportCardsWorkspaceData(args: {
  schoolId: string;
  academicYearId: string;
  termId: string;
  selectedPeriodId?: string | null;
  selectedClassGroupId?: string | null;
  homeroomClassGroupIds: readonly string[];
  staffId?: string | null;
  canReadAll: boolean;
}): Promise<ReportCardsWorkspaceData> {
  const homeroomIds = [...new Set(args.homeroomClassGroupIds)];
  const rawPeriods = await prisma.reportPeriod.findMany({
    where: { schoolId: args.schoolId, termId: args.termId },
    orderBy: { createdAt: "desc" },
  });

  const periods = rawPeriods.map(toPeriodOption);
  const activePeriod =
    (args.selectedPeriodId
      ? periods.find((p) => p.id === args.selectedPeriodId)
      : undefined) ??
    periods.at(0) ??
    null;

  const [classGroups, myTeachingSubmissions] = await Promise.all([
    fetchAccessibleClassOptions({
      schoolId: args.schoolId,
      academicYearId: args.academicYearId,
      periodId: activePeriod?.id ?? null,
      homeroomIds,
      canReadAll: args.canReadAll,
    }),
    !args.canReadAll && args.staffId && activePeriod
      ? fetchMyOtherClassSubmissions({
          schoolId: args.schoolId,
          academicYearId: args.academicYearId,
          termId: args.termId,
          periodId: activePeriod.id,
          staffId: args.staffId,
          excludeClassIds: homeroomIds,
        })
      : Promise.resolve([]),
  ]);

  const activeClassGroup =
    (args.selectedClassGroupId
      ? classGroups.find((c) => c.id === args.selectedClassGroupId)
      : undefined) ??
    classGroups.at(0) ??
    null;

  if (!activePeriod || !activeClassGroup) {
    return {
      periods,
      activePeriod,
      classGroups,
      activeClassGroup,
      subjectSubmissions: [],
      myTeachingSubmissions,
      reportCards: [],
      uncompiledStudentCount: 0,
    };
  }

  const details = await fetchClassReportDetails({
    schoolId: args.schoolId,
    termId: args.termId,
    periodId: activePeriod.id,
    classGroupId: activeClassGroup.id,
  });

  return {
    periods,
    activePeriod,
    classGroups,
    activeClassGroup,
    myTeachingSubmissions,
    ...details,
  };
}
