export interface MasterSubjectOption {
  id: string;
  code: string;
  name: string;
  isHomeroomDefault: boolean;
}

/**
 * Mengembalikan daftar ID mata pelajaran dari Master Sekolah yang ditandai
 * `isHomeroomDefault: true` sebagai pilihan awal checklist penugasan wali kelas.
 */
export function getDefaultHomeroomSubjectIds(
  subjects: readonly MasterSubjectOption[]
): string[] {
  return subjects.filter((s) => s.isHomeroomDefault).map((s) => s.id);
}
