import type { Prisma } from "@/generated/prisma/client";
import { ActionError } from "@/server/actions/safe-action";
import { prisma, recordAuditLog } from "@/server/db/prisma";

export interface RolloverInput {
  sourceAcademicYearId: string;
  newYearName: string;
  startYear: number;
  endYear: number;
  copyClassGroups: boolean;
  copyTeachingAssignments: boolean;
  enrollPromotedStudents: boolean;
  activateNewYear: boolean;
}

export interface RolloverResult {
  newAcademicYearId: string;
  copiedGradeSubjects: number;
  createdClassGroups: number;
  createdAssignments: number;
  enrolledStudents: number;
}

async function copyStructureAndClasses(
  tx: Prisma.TransactionClient,
  args: { schoolId: string; sourceYearId: string; newAyId: string; input: RolloverInput }
): Promise<{
  createdClassGroups: number;
  createdAssignments: number;
  enrolledStudents: number;
}> {
  if (!args.input.copyClassGroups) {
    return { createdClassGroups: 0, createdAssignments: 0, enrolledStudents: 0 };
  }

  const sourceClasses = await tx.classGroup.findMany({
    where: { schoolId: args.schoolId, academicYearId: args.sourceYearId },
    orderBy: { name: "asc" },
  });

  const firstClassByGrade = new Map<string, string>();
  const targetClassBySourceClass = new Map<string, string>();

  for (const sc of sourceClasses) {
    const createdCg = await tx.classGroup.create({
      data: {
        schoolId: args.schoolId,
        academicYearId: args.newAyId,
        gradeLevelId: sc.gradeLevelId,
        name: sc.name,
        program: sc.program,
        homeroomStaffId: sc.homeroomStaffId,
        roomId: sc.roomId,
        capacity: sc.capacity,
      },
    });
    targetClassBySourceClass.set(sc.id, createdCg.id);
    if (!firstClassByGrade.has(sc.gradeLevelId)) {
      firstClassByGrade.set(sc.gradeLevelId, createdCg.id);
    }
  }

  let createdAssignments = 0;
  if (args.input.copyTeachingAssignments) {
    const sourceAssignments = await tx.teachingAssignment.findMany({
      where: { schoolId: args.schoolId, academicYearId: args.sourceYearId },
    });
    const seenKeys = new Set<string>();
    const taRows: Prisma.TeachingAssignmentCreateManyInput[] = [];
    for (const ta of sourceAssignments) {
      const targetClassId = targetClassBySourceClass.get(ta.classGroupId);
      if (!targetClassId) continue;
      const key = `${ta.staffId}:${targetClassId}:${ta.subjectId}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      taRows.push({
        schoolId: args.schoolId,
        academicYearId: args.newAyId,
        termId: null,
        staffId: ta.staffId,
        classGroupId: targetClassId,
        subjectId: ta.subjectId,
        isPrimary: ta.isPrimary,
      });
    }
    if (taRows.length > 0) {
      await tx.teachingAssignment.createMany({ data: taRows, skipDuplicates: true });
      createdAssignments = taRows.length;
    }
  }

  let enrolledStudents = 0;
  if (args.input.enrollPromotedStudents) {
    const decisions = await tx.promotionDecision.findMany({
      where: { schoolId: args.schoolId, academicYearId: args.sourceYearId, status: "FINALIZED" },
      include: { enrollment: { select: { classGroupId: true } } },
    });
    const joinedDate = new Date(Date.UTC(args.input.startYear, 6, 1));
    const rows: Prisma.EnrollmentCreateManyInput[] = [];

    for (const dec of decisions) {
      const outcome = dec.decision ?? dec.proposed;
      let targetClassId: string | undefined;
      if (outcome === "RETAINED") {
        targetClassId = targetClassBySourceClass.get(dec.enrollment.classGroupId);
      } else if (outcome === "PROMOTED" && dec.toGradeLevelId) {
        targetClassId = firstClassByGrade.get(dec.toGradeLevelId);
      }
      if (!targetClassId) continue;
      rows.push({
        schoolId: args.schoolId,
        studentId: dec.studentId,
        classGroupId: targetClassId,
        academicYearId: args.newAyId,
        status: "ACTIVE",
        joinedAt: joinedDate,
      });
    }
    if (rows.length > 0) {
      const inserted = await tx.enrollment.createMany({ data: rows, skipDuplicates: true });
      enrolledStudents = inserted.count;
    }
  }

  return {
    createdClassGroups: sourceClasses.length,
    createdAssignments,
    enrolledStudents,
  };
}

export async function executeAcademicYearRollover(args: {
  schoolId: string;
  actorId: string;
  input: RolloverInput;
}): Promise<RolloverResult> {
  const { schoolId, actorId, input } = args;
  const sourceYear = await prisma.academicYear.findFirst({
    where: { id: input.sourceAcademicYearId, schoolId },
    select: { id: true, name: true, curriculumType: true },
  });
  if (!sourceYear) {
    throw new ActionError("Tahun ajaran sumber tidak ditemukan.");
  }
  const duplicate = await prisma.academicYear.findFirst({
    where: { schoolId, name: input.newYearName },
    select: { id: true },
  });
  if (duplicate) {
    throw new ActionError(`Tahun ajaran "${input.newYearName}" sudah ada di sekolah ini.`);
  }

  const result = await prisma.$transaction(async (tx) => {
    if (input.activateNewYear) {
      await tx.academicYear.updateMany({ where: { schoolId, status: "ACTIVE" }, data: { status: "CLOSED" } });
      await tx.term.updateMany({ where: { schoolId, status: "ACTIVE" }, data: { status: "CLOSED" } });
    }

    const newAy = await tx.academicYear.create({
      data: {
        schoolId,
        name: input.newYearName,
        startYear: input.startYear,
        endYear: input.endYear,
        curriculumType: sourceYear.curriculumType,
        startDate: new Date(Date.UTC(input.startYear, 6, 1)),
        endDate: new Date(Date.UTC(input.endYear, 5, 30)),
        status: input.activateNewYear ? "ACTIVE" : "PLANNING",
      },
    });

    await tx.term.createMany({
      data: [
        {
          schoolId,
          academicYearId: newAy.id,
          type: "GANJIL",
          name: "Ganjil",
          startDate: new Date(Date.UTC(input.startYear, 6, 1)),
          endDate: new Date(Date.UTC(input.startYear, 11, 19)),
          status: input.activateNewYear ? "ACTIVE" : "PLANNING",
        },
        {
          schoolId,
          academicYearId: newAy.id,
          type: "GENAP",
          name: "Genap",
          startDate: new Date(Date.UTC(input.endYear, 0, 4)),
          endDate: new Date(Date.UTC(input.endYear, 5, 19)),
          status: "PLANNING",
        },
      ],
    });

    const sourceGs = await tx.gradeSubject.findMany({ where: { schoolId, academicYearId: sourceYear.id } });
    if (sourceGs.length > 0) {
      await tx.gradeSubject.createMany({
        data: sourceGs.map((gs) => ({
          schoolId,
          academicYearId: newAy.id,
          gradeLevelId: gs.gradeLevelId,
          subjectId: gs.subjectId,
          curriculumType: gs.curriculumType,
          gradingPolicyId: gs.gradingPolicyId,
          kkm: gs.kkm,
          weeklyHours: gs.weeklyHours,
          reportOrder: gs.reportOrder,
          isMandatory: gs.isMandatory,
        })),
        skipDuplicates: true,
      });
    }

    const copied = await copyStructureAndClasses(tx, {
      schoolId,
      sourceYearId: sourceYear.id,
      newAyId: newAy.id,
      input,
    });
    return { newAcademicYearId: newAy.id, copiedGradeSubjects: sourceGs.length, ...copied };
  });

  await recordAuditLog({
    schoolId,
    actorId,
    action: "ROLLOVER_ACADEMIC_YEAR",
    entityType: "AcademicYear",
    entityId: result.newAcademicYearId,
    after: { sourceYear: sourceYear.name, ...result },
  });
  return result;
}
