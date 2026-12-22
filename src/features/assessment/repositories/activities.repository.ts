import { PROFILE_DIMENSIONS_SEED } from "@/config/curriculum-presets";
import type {
  CocurricularActivityItem,
  CocurricularClassOption,
  CocurricularPageData,
  CocurricularStudentRow,
  ExtracurricularAvailableStudent,
  ExtracurricularMemberRow,
  ExtracurricularOption,
  ExtracurricularPageData,
  ProfileDimensionOption,
} from "@/features/assessment/types/assessment.types";
import { prisma } from "@/server/db/prisma";

export async function getCocurricularPageData(args: {
  schoolId: string;
  academicYearId: string;
  termId: string;
  isMadrasah: boolean;
  selectedActivityId?: string | null;
  selectedClassGroupId?: string | null;
}): Promise<CocurricularPageData> {
  const [rawClasses, rawActivities] = await Promise.all([
    prisma.classGroup.findMany({
      where: { schoolId: args.schoolId, academicYearId: args.academicYearId },
      include: { gradeLevel: { select: { name: true, order: true } } },
      orderBy: [{ gradeLevel: { order: "asc" } }, { name: "asc" }],
    }),
    prisma.cocurricularActivity.findMany({
      where: { schoolId: args.schoolId, termId: args.termId },
      include: {
        dimensions: { select: { dimensionCode: true } },
        _count: { select: { assessments: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const classGroups: CocurricularClassOption[] = rawClasses.map((c) => ({
    id: c.id,
    name: c.name,
    gradeLevelName: c.gradeLevel.name,
  }));

  const activities: CocurricularActivityItem[] = rawActivities.map((act) => ({
    id: act.id,
    title: act.title,
    theme: act.theme,
    form: act.form,
    description: act.description,
    classGroupIds: act.classGroupIds,
    dimensionCodes: act.dimensions.map((d) => d.dimensionCode),
    assessedCount: act._count.assessments,
  }));

  const activeActivity =
    (args.selectedActivityId
      ? activities.find((a) => a.id === args.selectedActivityId)
      : undefined) ??
    activities.at(0) ??
    null;

  const targetClasses = activeActivity
    ? classGroups.filter((c) => activeActivity.classGroupIds.includes(c.id))
    : classGroups;
  const availableClasses = targetClasses.length > 0 ? targetClasses : classGroups;

  const activeClassGroup =
    (args.selectedClassGroupId
      ? availableClasses.find((c) => c.id === args.selectedClassGroupId)
      : undefined) ??
    availableClasses.at(0) ??
    null;

  const dimensions: ProfileDimensionOption[] = PROFILE_DIMENSIONS_SEED.filter(
    (d) => d.group === "PROFIL_LULUSAN" || (args.isMadrasah && d.group === "P5RA")
  ).map((d) => ({
    code: d.code,
    group: d.group,
    name: d.name,
    description: d.description,
  }));

  let students: CocurricularStudentRow[] = [];
  if (activeActivity && activeClassGroup) {
    const enrollments = await prisma.enrollment.findMany({
      where: {
        schoolId: args.schoolId,
        classGroupId: activeClassGroup.id,
        status: "ACTIVE",
      },
      include: { student: { select: { id: true, fullName: true, nis: true } } },
      orderBy: [{ rollNumber: "asc" }, { student: { fullName: "asc" } }],
    });

    const studentIds = enrollments.map((en) => en.student.id);
    const assessments =
      studentIds.length > 0
        ? await prisma.cocurricularAssessment.findMany({
            where: {
              activityId: activeActivity.id,
              studentId: { in: studentIds },
            },
            select: { studentId: true, dimensionCode: true, rating: true },
          })
        : [];

    const ratingMap = new Map<string, Partial<Record<string, string>>>();
    for (const a of assessments) {
      const entry = ratingMap.get(a.studentId) ?? {};
      entry[a.dimensionCode] = a.rating;
      ratingMap.set(a.studentId, entry);
    }

    students = enrollments.map((en) => ({
      studentId: en.student.id,
      rollNumber: en.rollNumber,
      fullName: en.student.fullName,
      nis: en.student.nis,
      ratingsByDimension: ratingMap.get(en.student.id) ?? {},
    }));
  }

  return {
    activities,
    activeActivity,
    classGroups: availableClasses,
    activeClassGroup,
    dimensions,
    students,
  };
}

export async function getExtracurricularPageData(args: {
  schoolId: string;
  academicYearId: string;
  termId: string;
  selectedExtracurricularId?: string | null;
}): Promise<ExtracurricularPageData> {
  const [rawExtras, staffList] = await Promise.all([
    prisma.extracurricular.findMany({
      where: { schoolId: args.schoolId, status: "ACTIVE" },
      include: {
        coach: { select: { fullName: true } },
        _count: {
          select: {
            members: { where: { academicYearId: args.academicYearId } },
          },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.staff.findMany({
      where: { schoolId: args.schoolId, deletedAt: null, status: "ACTIVE" },
      select: { id: true, fullName: true },
      orderBy: { fullName: "asc" },
    }),
  ]);

  const extracurriculars: ExtracurricularOption[] = rawExtras.map((e) => ({
    id: e.id,
    name: e.name,
    description: e.description,
    isMandatory: e.isMandatory,
    coachStaffId: e.coachStaffId,
    coachName: e.coach?.fullName ?? null,
    externalCoachName: e.externalCoachName,
    schedule: e.schedule,
    memberCount: e._count.members,
  }));

  const activeExtracurricular =
    (args.selectedExtracurricularId
      ? extracurriculars.find((e) => e.id === args.selectedExtracurricularId)
      : undefined) ??
    extracurriculars.at(0) ??
    null;

  if (!activeExtracurricular) {
    return {
      extracurriculars,
      activeExtracurricular: null,
      staffList,
      members: [],
      availableStudents: [],
    };
  }

  const [rawMembers, activeStudents] = await Promise.all([
    prisma.extracurricularMember.findMany({
      where: {
        extracurricularId: activeExtracurricular.id,
        academicYearId: args.academicYearId,
      },
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            nis: true,
            enrollments: {
              where: { academicYearId: args.academicYearId, status: "ACTIVE" },
              include: { classGroup: { select: { name: true } } },
              take: 1,
            },
          },
        },
        assessments: { where: { termId: args.termId }, take: 1 },
      },
      orderBy: { student: { fullName: "asc" } },
    }),
    prisma.student.findMany({
      where: { schoolId: args.schoolId, deletedAt: null, status: "ACTIVE" },
      select: {
        id: true,
        fullName: true,
        nis: true,
        enrollments: {
          where: { academicYearId: args.academicYearId, status: "ACTIVE" },
          include: { classGroup: { select: { name: true } } },
          take: 1,
        },
      },
      orderBy: { fullName: "asc" },
    }),
  ]);

  const memberStudentIds = new Set(rawMembers.map((m) => m.studentId));
  const members: ExtracurricularMemberRow[] = rawMembers.map((m) => {
    const assessment = m.assessments.at(0);
    return {
      memberId: m.id,
      studentId: m.studentId,
      fullName: m.student.fullName,
      nis: m.student.nis,
      classGroupName: m.student.enrollments.at(0)?.classGroup.name ?? null,
      predicate: assessment?.predicate ?? "",
      description: assessment?.description ?? "",
    };
  });

  const availableStudents: ExtracurricularAvailableStudent[] = activeStudents
    .filter((s) => !memberStudentIds.has(s.id))
    .map((s) => ({
      studentId: s.id,
      fullName: s.fullName,
      nis: s.nis,
      classGroupName: s.enrollments.at(0)?.classGroup.name ?? null,
    }));

  return {
    extracurriculars,
    activeExtracurricular,
    staffList,
    members,
    availableStudents,
  };
}
