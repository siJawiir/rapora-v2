import type { Prisma } from "@/generated/prisma/client";

export interface CocurricularRatingEntry {
  studentId: string;
  dimensionCode: string;
  rating: string;
}

export async function persistCocurricularRatings(
  tx: Prisma.TransactionClient,
  args: {
    activityId: string;
    entries: readonly CocurricularRatingEntry[];
    assessedById: string;
  }
): Promise<void> {
  if (args.entries.length === 0) return;

  const existingRows = await tx.cocurricularAssessment.findMany({
    where: {
      activityId: args.activityId,
      studentId: { in: Array.from(new Set(args.entries.map((e) => e.studentId))) },
      dimensionCode: {
        in: Array.from(new Set(args.entries.map((e) => e.dimensionCode))),
      },
    },
    select: { id: true, studentId: true, dimensionCode: true, rating: true },
  });
  const existingByKey = new Map(
    existingRows.map((r) => [`${r.studentId}:${r.dimensionCode}`, r])
  );

  const deleteIds: string[] = [];
  const toCreate: {
    activityId: string;
    studentId: string;
    dimensionCode: string;
    rating: string;
    assessedById: string;
  }[] = [];
  const updates: { id: string; rating: string }[] = [];

  for (const entry of args.entries) {
    const trimmed = entry.rating.trim();
    const prev = existingByKey.get(`${entry.studentId}:${entry.dimensionCode}`);

    if (!trimmed) {
      if (prev) deleteIds.push(prev.id);
      continue;
    }
    if (!prev) {
      toCreate.push({
        activityId: args.activityId,
        studentId: entry.studentId,
        dimensionCode: entry.dimensionCode,
        rating: trimmed,
        assessedById: args.assessedById,
      });
      continue;
    }
    if (prev.rating !== trimmed) {
      updates.push({ id: prev.id, rating: trimmed });
    }
  }

  if (deleteIds.length > 0) {
    await tx.cocurricularAssessment.deleteMany({
      where: { id: { in: deleteIds } },
    });
  }
  if (toCreate.length > 0) {
    await tx.cocurricularAssessment.createMany({
      data: toCreate,
      skipDuplicates: true,
    });
  }
  await Promise.all(
    updates.map((row) =>
      tx.cocurricularAssessment.update({
        where: { id: row.id },
        data: { rating: row.rating, assessedById: args.assessedById },
      })
    )
  );
}
