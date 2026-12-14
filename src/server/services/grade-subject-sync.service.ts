import {
  type EducationLevelValue,
  isPaudLevel,
} from "@/config/education-levels";
import { GRADING_POLICY_PRESETS } from "@/config/curriculum-presets";
import { prisma } from "@/server/db/prisma";

export interface PolicyOptionLite {
  id: string;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  scaleType: "NUMERIC_100" | "QUALITATIVE" | "K13_DUAL";
  defaultKktp: number | null;
}

export function resolveDefaultGradingPolicyId(args: {
  policies: readonly PolicyOptionLite[];
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  subjectKind: string;
  schoolLevel: string;
}): PolicyOptionLite | null {
  const isPaud =
    args.subjectKind === "PAUD_ELEMENT" ||
    isPaudLevel(args.schoolLevel as EducationLevelValue);

  if (isPaud) {
    const qualitative = args.policies.find((p) => p.scaleType === "QUALITATIVE");
    if (qualitative) return qualitative;
  }

  if (args.curriculumType === "KURIKULUM_2013") {
    const k13 = args.policies.find(
      (p) => p.curriculumType === "KURIKULUM_2013" || p.scaleType === "K13_DUAL"
    );
    if (k13) return k13;
  }

  const numeric = args.policies.find(
    (p) =>
      p.curriculumType === "KURIKULUM_NASIONAL" &&
      p.scaleType === "NUMERIC_100"
  );
  return numeric ?? args.policies.at(0) ?? null;
}

async function ensureSchoolPolicies(
  schoolId: string
): Promise<PolicyOptionLite[]> {
  const existing = await prisma.gradingPolicy.findMany({
    where: { schoolId },
    orderBy: { name: "asc" },
  });
  if (existing.length > 0) {
    return existing.map((p) => ({
      id: p.id,
      curriculumType: p.curriculumType,
      scaleType: p.scaleType,
      defaultKktp: p.defaultKktp !== null ? Number(p.defaultKktp) : null,
    }));
  }

  await prisma.gradingPolicy.createMany({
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

  const seeded = await prisma.gradingPolicy.findMany({
    where: { schoolId },
    orderBy: { name: "asc" },
  });
  return seeded.map((p) => ({
    id: p.id,
    curriculumType: p.curriculumType,
    scaleType: p.scaleType,
    defaultKktp: p.defaultKktp !== null ? Number(p.defaultKktp) : null,
  }));
}

export async function ensureGradeSubjectsForAssignments(args: {
  schoolId: string;
  academicYearId: string;
  schoolLevel: string;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
}): Promise<number> {
  const [assignments, existing, policies] = await Promise.all([
    prisma.teachingAssignment.findMany({
      where: { schoolId: args.schoolId, academicYearId: args.academicYearId },
      include: {
        classGroup: { select: { gradeLevelId: true } },
        subject: { select: { id: true, kind: true, name: true } },
      },
      orderBy: [{ subject: { name: "asc" } }],
    }),
    prisma.gradeSubject.findMany({
      where: { schoolId: args.schoolId, academicYearId: args.academicYearId },
      select: { gradeLevelId: true, subjectId: true, reportOrder: true },
    }),
    ensureSchoolPolicies(args.schoolId),
  ]);

  const existingKeys = new Set(
    existing.map((gs) => `${gs.gradeLevelId}:${gs.subjectId}`)
  );
  const maxOrderByLevel = new Map<string, number>();
  for (const gs of existing) {
    const cur = maxOrderByLevel.get(gs.gradeLevelId) ?? 0;
    if (gs.reportOrder > cur) maxOrderByLevel.set(gs.gradeLevelId, gs.reportOrder);
  }

  const toCreate: {
    schoolId: string;
    academicYearId: string;
    gradeLevelId: string;
    subjectId: string;
    curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
    gradingPolicyId: string;
    kkm: number | null;
    reportOrder: number;
    isMandatory: boolean;
  }[] = [];

  for (const ta of assignments) {
    const gradeLevelId = ta.classGroup.gradeLevelId;
    const key = `${gradeLevelId}:${ta.subjectId}`;
    if (existingKeys.has(key)) continue;

    const policy = resolveDefaultGradingPolicyId({
      policies,
      curriculumType: args.curriculumType,
      subjectKind: ta.subject.kind,
      schoolLevel: args.schoolLevel,
    });
    if (!policy) continue;

    existingKeys.add(key);
    const nextOrder = (maxOrderByLevel.get(gradeLevelId) ?? 0) + 1;
    maxOrderByLevel.set(gradeLevelId, nextOrder);

    toCreate.push({
      schoolId: args.schoolId,
      academicYearId: args.academicYearId,
      gradeLevelId,
      subjectId: ta.subjectId,
      curriculumType: args.curriculumType,
      gradingPolicyId: policy.id,
      kkm: policy.defaultKktp,
      reportOrder: nextOrder,
      isMandatory: true,
    });
  }

  if (toCreate.length === 0) return 0;

  const res = await prisma.gradeSubject.createMany({
    data: toCreate,
    skipDuplicates: true,
  });
  return res.count;
}

export async function seedGradeSubjectsForGradeLevel(args: {
  schoolId: string;
  academicYearId: string;
  gradeLevelId: string;
  schoolLevel: string;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
}): Promise<number> {
  const [subjects, existing, policies] = await Promise.all([
    prisma.subject.findMany({
      where: { schoolId: args.schoolId, deletedAt: null, status: "ACTIVE" },
      orderBy: [{ group: "asc" }, { name: "asc" }],
    }),
    prisma.gradeSubject.findMany({
      where: {
        schoolId: args.schoolId,
        academicYearId: args.academicYearId,
        gradeLevelId: args.gradeLevelId,
      },
      select: { subjectId: true, reportOrder: true },
    }),
    ensureSchoolPolicies(args.schoolId),
  ]);

  const existingIds = new Set(existing.map((e) => e.subjectId));
  let order = existing.reduce((max, e) => Math.max(max, e.reportOrder), 0);

  const toCreate = subjects
    .filter((s) => !existingIds.has(s.id))
    .map((s) => {
      const policy = resolveDefaultGradingPolicyId({
        policies,
        curriculumType: args.curriculumType,
        subjectKind: s.kind,
        schoolLevel: args.schoolLevel,
      });
      if (!policy) return null;
      order++;
      return {
        schoolId: args.schoolId,
        academicYearId: args.academicYearId,
        gradeLevelId: args.gradeLevelId,
        subjectId: s.id,
        curriculumType: args.curriculumType,
        gradingPolicyId: policy.id,
        kkm: policy.defaultKktp,
        reportOrder: order,
        isMandatory: true,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  if (toCreate.length === 0) return 0;

  const res = await prisma.gradeSubject.createMany({
    data: toCreate,
    skipDuplicates: true,
  });
  return res.count;
}
