import type { Prisma } from "@/generated/prisma/client";
import type {
  AssessmentPurpose,
  AssessmentTechnique,
  ObjectiveDomain,
} from "@/generated/prisma/enums";
import { prisma } from "@/server/db/prisma";

type DbTx = Prisma.TransactionClient;

export async function resolveScopedObjectiveAndParallelIds(args: {
  schoolId: string;
  academicYearId: string;
  gradeLevelId: string;
  subjectId: string;
  objectiveIds: readonly string[];
  requestedParallelIds: readonly string[];
  isCreating: boolean;
  canWriteId: (id: string) => boolean;
}): Promise<{ objectiveIds: string[]; parallelAssignmentIds: string[] }> {
  const [validObjectives, candidateParallel] = await Promise.all([
    args.objectiveIds.length > 0
      ? prisma.learningObjective.findMany({
          where: {
            id: { in: [...args.objectiveIds] },
            schoolId: args.schoolId,
            subjectId: args.subjectId,
            gradeLevelId: args.gradeLevelId,
          },
          select: { id: true },
        })
      : Promise.resolve([]),
    args.isCreating && args.requestedParallelIds.length > 0
      ? prisma.teachingAssignment.findMany({
          where: {
            id: { in: [...args.requestedParallelIds] },
            schoolId: args.schoolId,
            academicYearId: args.academicYearId,
            subjectId: args.subjectId,
            classGroup: { gradeLevelId: args.gradeLevelId },
          },
          select: { id: true },
        })
      : Promise.resolve([]),
  ]);

  return {
    objectiveIds: validObjectives.map((o) => o.id),
    parallelAssignmentIds: candidateParallel
      .map((p) => p.id)
      .filter((id) => args.canWriteId(id)),
  };
}

export interface AssessmentBlueprintPayload {
  schoolId: string;
  userId: string;
  academicYearId: string;
  gradeLevelId: string;
  subjectId: string;
  termId: string;
  primaryAssignmentId: string;
  parallelAssignmentIds: readonly string[];
  title: string;
  purpose: AssessmentPurpose;
  domain: ObjectiveDomain;
  componentKey: string | null;
  technique: AssessmentTechnique;
  dateUtc: Date;
  maxScore: number;
  weight: number;
  objectiveIds: readonly string[];
}

export async function createAssessmentsWithOptionalBlueprint(
  tx: DbTx,
  args: AssessmentBlueprintPayload
): Promise<{ id: string; createdCount: number }> {
  const uniqueTargets = [
    args.primaryAssignmentId,
    ...args.parallelAssignmentIds.filter((id) => id !== args.primaryAssignmentId),
  ];

  let templateId: string | null = null;
  if (uniqueTargets.length > 1) {
    const tpl = await tx.assessmentTemplate.create({
      data: {
        schoolId: args.schoolId,
        academicYearId: args.academicYearId,
        gradeLevelId: args.gradeLevelId,
        subjectId: args.subjectId,
        termId: args.termId,
        title: args.title,
        purpose: args.purpose,
        domain: args.domain,
        componentKey: args.componentKey,
        technique: args.technique,
        defaultDate: args.dateUtc,
        maxScore: args.maxScore,
        weight: args.weight,
        createdById: args.userId,
        objectives: {
          create: args.objectiveIds.map((learningObjectiveId) => ({
            learningObjectiveId,
          })),
        },
      },
      select: { id: true },
    });
    templateId = tpl.id;
  }

  let primaryCreatedId = "";
  for (const targetAssignmentId of uniqueTargets) {
    const created = await tx.assessment.create({
      data: {
        schoolId: args.schoolId,
        teachingAssignmentId: targetAssignmentId,
        termId: args.termId,
        templateId,
        title: args.title,
        purpose: args.purpose,
        domain: args.domain,
        componentKey: args.componentKey,
        technique: args.technique,
        date: args.dateUtc,
        maxScore: args.maxScore,
        weight: args.weight,
        objectives: {
          create: args.objectiveIds.map((learningObjectiveId) => ({
            learningObjectiveId,
          })),
        },
      },
      select: { id: true },
    });
    if (targetAssignmentId === args.primaryAssignmentId) {
      primaryCreatedId = created.id;
    }
  }

  return { id: primaryCreatedId, createdCount: uniqueTargets.length };
}

async function replaceAssessmentObjectives(
  tx: DbTx,
  assessmentId: string,
  objectiveIds: readonly string[]
): Promise<void> {
  await tx.assessmentObjective.deleteMany({ where: { assessmentId } });
  if (objectiveIds.length > 0) {
    await tx.assessmentObjective.createMany({
      data: objectiveIds.map((learningObjectiveId) => ({
        assessmentId,
        learningObjectiveId,
      })),
    });
  }
}

export async function updateAssessmentWithOptionalSync(
  tx: DbTx,
  args: {
    assessmentId: string;
    schoolId: string;
    templateId: string | null;
    syncToParallel: boolean;
    writableSiblingAssignmentIds: readonly string[] | null;
    title: string;
    purpose: AssessmentPurpose;
    domain: ObjectiveDomain;
    componentKey: string | null;
    technique: AssessmentTechnique;
    dateUtc: Date;
    maxScore: number;
    weight: number;
    objectiveIds: readonly string[];
  }
): Promise<{ id: string; syncedCount: number }> {
  await tx.assessment.update({
    where: { id: args.assessmentId },
    data: {
      title: args.title,
      purpose: args.purpose,
      domain: args.domain,
      componentKey: args.componentKey,
      technique: args.technique,
      date: args.dateUtc,
      maxScore: args.maxScore,
      weight: args.weight,
    },
  });
  await replaceAssessmentObjectives(tx, args.assessmentId, args.objectiveIds);

  if (!args.templateId || !args.syncToParallel) {
    return { id: args.assessmentId, syncedCount: 1 };
  }

  await tx.assessmentTemplate.update({
    where: { id: args.templateId },
    data: {
      title: args.title,
      purpose: args.purpose,
      domain: args.domain,
      componentKey: args.componentKey,
      technique: args.technique,
      maxScore: args.maxScore,
      weight: args.weight,
    },
  });
  await tx.assessmentTemplateObjective.deleteMany({
    where: { templateId: args.templateId },
  });
  if (args.objectiveIds.length > 0) {
    await tx.assessmentTemplateObjective.createMany({
      data: args.objectiveIds.map((learningObjectiveId) => ({
        templateId: args.templateId ?? "",
        learningObjectiveId,
      })),
    });
  }

  const siblings = await tx.assessment.findMany({
    where: {
      schoolId: args.schoolId,
      templateId: args.templateId,
      id: { not: args.assessmentId },
      ...(args.writableSiblingAssignmentIds !== null
        ? { teachingAssignmentId: { in: [...args.writableSiblingAssignmentIds] } }
        : {}),
    },
    select: { id: true },
  });

  for (const sib of siblings) {
    await tx.assessment.update({
      where: { id: sib.id },
      data: {
        title: args.title,
        purpose: args.purpose,
        domain: args.domain,
        componentKey: args.componentKey,
        technique: args.technique,
        maxScore: args.maxScore,
        weight: args.weight,
      },
    });
    await replaceAssessmentObjectives(tx, sib.id, args.objectiveIds);
  }

  return { id: args.assessmentId, syncedCount: 1 + siblings.length };
}
