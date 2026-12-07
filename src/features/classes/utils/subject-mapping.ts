import type { MappedSubjectRow } from "@/features/classes/components/subject-assignment-row";
import type { MasterSubjectOption } from "@/features/classes/utils/homeroom-helper";

export interface AssignmentInput {
  id: string;
  subject: { id: string; code: string; name: string };
  staff: { id: string; fullName: string };
}

/**
 * Menggabungkan master mata pelajaran dengan daftar penugasan guru pada rombel,
 * termasuk mapel historis/ekstra yang sudah ditugaskan tetapi tidak ada di filter master.
 */
export function buildMappedSubjectRows(
  subjects: readonly MasterSubjectOption[],
  assignments: readonly AssignmentInput[]
): MappedSubjectRow[] {
  const bySubjectId = new Map(assignments.map((a) => [a.subject.id, a]));
  const rows: MappedSubjectRow[] = subjects.map((sub) => {
    const found = bySubjectId.get(sub.id);
    return {
      subjectId: sub.id,
      code: sub.code,
      name: sub.name,
      isHomeroomDefault: sub.isHomeroomDefault,
      assignmentId: found?.id ?? null,
      staffId: found?.staff.id ?? null,
      staffName: found?.staff.fullName ?? null,
    };
  });

  const subjectIdSet = new Set(subjects.map((s) => s.id));
  for (const a of assignments) {
    if (!subjectIdSet.has(a.subject.id)) {
      rows.push({
        subjectId: a.subject.id,
        code: a.subject.code,
        name: a.subject.name,
        isHomeroomDefault: false,
        assignmentId: a.id,
        staffId: a.staff.id,
        staffName: a.staff.fullName,
      });
    }
  }
  return rows;
}
