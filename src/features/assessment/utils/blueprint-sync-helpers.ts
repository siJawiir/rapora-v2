export interface ParallelCandidateRecord {
  id: string;
  classGroupId: string;
  classGroupName: string;
  staffName: string;
  isMine: boolean;
}

export function filterWritableParallelAssignments<
  T extends ParallelCandidateRecord,
>(candidates: readonly T[], writableIds: readonly string[] | null): T[] {
  if (writableIds === null) return [...candidates];
  const writableSet = new Set(writableIds);
  return candidates.filter((item) => writableSet.has(item.id));
}

export function findMissingTemplateIds(
  templates: readonly { id: string }[],
  existingAssessments: readonly { templateId: string | null }[]
): string[] {
  const existingSet = new Set(
    existingAssessments
      .map((a) => a.templateId)
      .filter((id): id is string => Boolean(id))
  );
  return templates
    .map((t) => t.id)
    .filter((templateId) => !existingSet.has(templateId));
}
