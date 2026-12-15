import { isEarlyChildhoodScope } from "@/config/education-levels";
import { loadBatchesAndAlumni } from "@/features/graduation/repositories/graduation-batches.repository";
import { loadPromotionRowsForClass } from "@/features/graduation/repositories/graduation-promotion.repository";
import type {
  AcademicYearOption,
  ClassGroupOption,
  GraduationWorkspaceData,
  RolloverPreviewData,
} from "@/features/graduation/types/graduation.types";
import { prisma } from "@/server/db/prisma";

interface WorkspaceParams {
  schoolId: string;
  academicYearId: string;
  selectedClassId?: string;
  canAccessAll: boolean;
  homeroomClassGroupIds: readonly string[];
}

async function loadRolloverPreview(args: {
  schoolId: string;
  academicYearId: string;
  sourceYear: AcademicYearOption | null;
  allClasses: ClassGroupOption[];
}): Promise<RolloverPreviewData> {
  const [gradeSubjectsCount, teachingAssignmentsCount, finalizedPromotionsCount] =
    await Promise.all([
      prisma.gradeSubject.count({
        where: { schoolId: args.schoolId, academicYearId: args.academicYearId },
      }),
      prisma.teachingAssignment.count({
        where: { schoolId: args.schoolId, academicYearId: args.academicYearId },
      }),
      prisma.promotionDecision.count({
        where: { schoolId: args.schoolId, academicYearId: args.academicYearId, status: "FINALIZED" },
      }),
    ]);

  const nonFinalStudentsTotal = args.allClasses
    .filter((c) => !c.isFinalGrade)
    .reduce((sum, c) => sum + c.studentCount, 0);
  const nextStartYear = (args.sourceYear?.startYear ?? 2026) + 1;

  return {
    sourceYear: args.sourceYear,
    gradeSubjectsCount,
    classGroupsCount: args.allClasses.length,
    teachingAssignmentsCount,
    finalizedPromotionsCount,
    pendingPromotionsCount: Math.max(0, nonFinalStudentsTotal - finalizedPromotionsCount),
    suggestedNewYearName: `${nextStartYear}/${nextStartYear + 1}`,
    suggestedStartYear: nextStartYear,
    suggestedEndYear: nextStartYear + 1,
  };
}

export async function getGraduationWorkspaceData(
  params: WorkspaceParams
): Promise<GraduationWorkspaceData> {
  const [school, academicYears, gradeLevels, rawClasses] = await Promise.all([
    prisma.school.findUniqueOrThrow({
      where: { id: params.schoolId },
      select: { id: true, name: true, level: true, city: true },
    }),
    prisma.academicYear.findMany({
      where: { schoolId: params.schoolId },
      orderBy: { startYear: "desc" },
      select: { id: true, name: true, startYear: true, endYear: true, status: true },
    }),
    prisma.gradeLevel.findMany({
      where: { schoolId: params.schoolId },
      orderBy: { order: "asc" },
      select: { id: true, name: true, numericLevel: true, phase: true, isFinal: true, order: true },
    }),
    prisma.classGroup.findMany({
      where: {
        schoolId: params.schoolId,
        academicYearId: params.academicYearId,
        ...(params.canAccessAll ? {} : { id: { in: [...params.homeroomClassGroupIds] } }),
      },
      include: {
        gradeLevel: { select: { id: true, name: true, phase: true, isFinal: true } },
        homeroomStaff: { select: { fullName: true } },
        _count: { select: { enrollments: { where: { status: { in: ["ACTIVE", "COMPLETED"] } } } } },
      },
      orderBy: [{ gradeLevel: { order: "asc" } }, { name: "asc" }],
    }),
  ]);

  const activeAcademicYear =
    academicYears.find((ay) => ay.id === params.academicYearId) ?? academicYears.at(0) ?? null;

  const allActiveClasses: ClassGroupOption[] = rawClasses.map((cg) => ({
    id: cg.id,
    name: cg.name,
    gradeLevelId: cg.gradeLevel.id,
    gradeLevelName: cg.gradeLevel.name,
    phase: cg.gradeLevel.phase,
    isFinalGrade: cg.gradeLevel.isFinal,
    homeroomStaffName: cg.homeroomStaff?.fullName ?? null,
    studentCount: cg._count.enrollments,
  }));

  const nonFinalClasses = allActiveClasses.filter((c) => !c.isFinalGrade);
  const chosenClassId =
    (params.selectedClassId && nonFinalClasses.some((c) => c.id === params.selectedClassId)
      ? params.selectedClassId
      : nonFinalClasses.at(0)?.id) ?? null;

  const [promotionRows, rolloverPreview, batchesAndAlumni, rawTransfers, rawActiveStudents] =
    await Promise.all([
      chosenClassId
        ? loadPromotionRowsForClass({
            schoolId: params.schoolId,
            academicYearId: params.academicYearId,
            classGroupId: chosenClassId,
          })
        : Promise.resolve([]),
      loadRolloverPreview({
        schoolId: params.schoolId,
        academicYearId: params.academicYearId,
        sourceYear: activeAcademicYear,
        allClasses: allActiveClasses,
      }),
      loadBatchesAndAlumni({ schoolId: params.schoolId, academicYearId: params.academicYearId }),
      prisma.studentTransfer.findMany({
        where: { schoolId: params.schoolId },
        include: { student: { select: { fullName: true, nis: true, status: true } } },
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
        take: 80,
      }),
      prisma.student.findMany({
        where: { schoolId: params.schoolId, status: "ACTIVE", deletedAt: null },
        include: {
          enrollments: {
            where: { academicYearId: params.academicYearId, status: "ACTIVE" },
            take: 1,
            include: { classGroup: { select: { name: true } } },
          },
        },
        orderBy: { fullName: "asc" },
        take: 250,
      }),
    ]);

  return {
    school: {
      id: school.id,
      name: school.name,
      level: school.level,
      city: school.city,
      isEarlyChildhood: isEarlyChildhoodScope(school.level),
    },
    academicYears,
    activeAcademicYear,
    gradeLevels,
    nonFinalClasses,
    finalClasses: allActiveClasses.filter((c) => c.isFinalGrade),
    allActiveClasses,
    selectedClassId: chosenClassId,
    promotionRows,
    rolloverPreview,
    graduationBatches: batchesAndAlumni.batches,
    alumniRows: batchesAndAlumni.alumni,
    transfers: rawTransfers.map((tr) => ({
      id: tr.id,
      studentId: tr.studentId,
      studentName: tr.student.fullName,
      nis: tr.student.nis,
      direction: tr.direction,
      date: tr.date.toISOString().slice(0, 10),
      otherSchool: tr.otherSchool,
      reason: tr.reason,
      letterNumber: tr.letterNumber,
      studentStatus: tr.student.status,
    })),
    activeStudents: rawActiveStudents.map((s) => ({
      id: s.id,
      fullName: s.fullName,
      nis: s.nis,
      className: s.enrollments.at(0)?.classGroup.name ?? null,
    })),
  };
}
