import { z } from "zod";

export const upsertClassGroupSchema = z.object({
  id: z.uuid().optional(),
  academicYearId: z.uuid(),
  gradeLevelId: z.uuid("Pilih tingkat kelas."),
  name: z.string().trim().min(1, "Nama rombel wajib diisi.").max(60),
  program: z.string().trim().max(80).optional().or(z.literal("")),
  homeroomStaffId: z.uuid().optional().or(z.literal("")),
  capacity: z.number().int().min(1).max(100).nullable().optional(),
});

export type UpsertClassGroupInput = z.infer<typeof upsertClassGroupSchema>;

export const enrollStudentsSchema = z.object({
  classGroupId: z.uuid(),
  studentIds: z.array(z.uuid()).min(1, "Pilih minimal satu siswa."),
});

export const removeEnrollmentSchema = z.object({
  enrollmentId: z.uuid(),
  classGroupId: z.uuid(),
});

export const upsertTeachingAssignmentSchema = z.object({
  classGroupId: z.uuid(),
  staffId: z.uuid("Pilih guru pengampu."),
  subjectId: z.uuid("Pilih mata pelajaran."),
});

export type UpsertTeachingAssignmentInput = z.infer<
  typeof upsertTeachingAssignmentSchema
>;

export const assignHomeroomSubjectsSchema = z.object({
  classGroupId: z.uuid(),
  subjectIds: z.array(z.uuid()).min(1, "Centang minimal satu mapel."),
});

export const deleteTeachingAssignmentSchema = z.object({
  id: z.uuid(),
  classGroupId: z.uuid(),
});

export interface ClassGroupCardItem {
  id: string;
  name: string;
  program: string | null;
  capacity: number | null;
  gradeLevel: { id: string; name: string; phase: string; order: number };
  homeroomStaff: { id: string; fullName: string } | null;
  studentCount: number;
  assignmentCount: number;
}
