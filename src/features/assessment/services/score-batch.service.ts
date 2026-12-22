import type { Prisma } from "@/generated/prisma/client";

export interface ScoreBatchEntry {
  assessmentId: string;
  studentId: string;
  enrollmentId: string;
  score: number | null;
  qualitative: string | null;
  remedialScore: number | null;
  isExcused: boolean;
}

export async function persistAssessmentScoreBatch(
  tx: Prisma.TransactionClient,
  args: {
    entries: readonly ScoreBatchEntry[];
    gradedById: string;
  }
): Promise<void> {
  if (args.entries.length === 0) return;

  const entryAssessmentIds = Array.from(
    new Set(args.entries.map((e) => e.assessmentId))
  );
  const entryStudentIds = Array.from(
    new Set(args.entries.map((e) => e.studentId))
  );

  const existingScores = await tx.assessmentScore.findMany({
    where: {
      assessmentId: { in: entryAssessmentIds },
      studentId: { in: entryStudentIds },
    },
    select: {
      id: true,
      assessmentId: true,
      studentId: true,
      score: true,
      qualitative: true,
      remedialScore: true,
      isExcused: true,
    },
  });
  const existingByKey = new Map(
    existingScores.map((s) => [`${s.assessmentId}:${s.studentId}`, s])
  );

  const deleteIds: string[] = [];
  const toCreate: (ScoreBatchEntry & { gradedById: string })[] = [];
  const updates: (ScoreBatchEntry & { id: string })[] = [];

  for (const entry of args.entries) {
    const prev = existingByKey.get(`${entry.assessmentId}:${entry.studentId}`);
    const hasValue =
      entry.score !== null ||
      entry.qualitative !== null ||
      entry.remedialScore !== null ||
      entry.isExcused;

    if (!hasValue) {
      if (prev) deleteIds.push(prev.id);
      continue;
    }

    if (!prev) {
      toCreate.push({ ...entry, gradedById: args.gradedById });
      continue;
    }

    const prevScore = prev.score !== null ? Number(prev.score) : null;
    const prevRemedial =
      prev.remedialScore !== null ? Number(prev.remedialScore) : null;
    if (
      prevScore === entry.score &&
      prev.qualitative === entry.qualitative &&
      prevRemedial === entry.remedialScore &&
      prev.isExcused === entry.isExcused
    ) {
      continue;
    }

    updates.push({ ...entry, id: prev.id });
  }

  if (deleteIds.length > 0) {
    await tx.assessmentScore.deleteMany({ where: { id: { in: deleteIds } } });
  }
  if (toCreate.length > 0) {
    await tx.assessmentScore.createMany({ data: toCreate, skipDuplicates: true });
  }
  await Promise.all(
    updates.map((row) =>
      tx.assessmentScore.update({
        where: { id: row.id },
        data: {
          enrollmentId: row.enrollmentId,
          score: row.score,
          qualitative: row.qualitative,
          remedialScore: row.remedialScore,
          isExcused: row.isExcused,
          gradedById: args.gradedById,
        },
      })
    )
  );
}
