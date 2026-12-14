import {
  GRADE_LEVEL_PRESETS,
  GRADING_POLICY_PRESETS,
  getSubjectPresetForLevel,
} from "@/config/curriculum-presets";
import {
  type EducationLevelValue,
  isMadrasahLevel,
} from "@/config/education-levels";
import { prisma, recordAuditLog } from "@/server/db/prisma";
import { seedGradeSubjectsForGradeLevel } from "@/server/services/grade-subject-sync.service";

export async function applySchoolPresetService(params: {
  schoolId: string;
  actorId: string;
  level: EducationLevelValue;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013";
}): Promise<void> {
  const { schoolId, actorId, level, curriculumType } = params;
  const isMadrasah = isMadrasahLevel(level);

  await prisma.$transaction(async (tx) => {
    await tx.school.update({
      where: { id: schoolId },
      data: { level, isMadrasah },
    });

    for (const gl of GRADE_LEVEL_PRESETS[level]) {
      const exists = await tx.gradeLevel.findFirst({
        where: { schoolId, numericLevel: gl.numericLevel, name: gl.name },
      });
      if (!exists) {
        await tx.gradeLevel.create({
          data: {
            schoolId,
            name: gl.name,
            numericLevel: gl.numericLevel,
            phase: gl.phase,
            educationLevel: level,
            isFinal: gl.isFinal,
            order: gl.order,
          },
        });
      }
    }

    for (const sub of getSubjectPresetForLevel(level)) {
      await tx.subject.upsert({
        where: { schoolId_code: { schoolId, code: sub.code } },
        update: {},
        create: {
          schoolId,
          code: sub.code,
          name: sub.name,
          shortName: sub.shortName,
          kind: sub.kind,
          group: sub.group,
          isHomeroomDefault: sub.isHomeroomDefault,
        },
      });
    }

    const existingPolicies = await tx.gradingPolicy.count({
      where: { schoolId },
    });
    if (existingPolicies === 0) {
      await tx.gradingPolicy.createMany({
        data: GRADING_POLICY_PRESETS.map((preset) => ({
          schoolId,
          name: preset.name,
          curriculumType: preset.curriculumType,
          scaleType: preset.scaleType,
          defaultKktp: preset.defaultKktp,
          components: preset.components,
          predicateRanges: preset.predicateRanges ?? undefined,
          qualitativeScale: preset.qualitativeScale ?? undefined,
          isPreset: true,
        })),
      });
    }
  });

  const activeYear = await prisma.academicYear.findFirst({
    where: { schoolId, status: "ACTIVE" },
    select: { id: true },
  });
  if (activeYear) {
    const levels = await prisma.gradeLevel.findMany({
      where: { schoolId },
      select: { id: true },
    });
    for (const gl of levels) {
      await seedGradeSubjectsForGradeLevel({
        schoolId,
        academicYearId: activeYear.id,
        gradeLevelId: gl.id,
        schoolLevel: level,
        curriculumType,
      });
    }
  }

  await recordAuditLog({
    schoolId,
    actorId,
    action: "school.apply_preset",
    entityType: "School",
    entityId: schoolId,
    after: { level, curriculumType },
  });
}
