import { z } from "zod";

const dateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD.");

export const attendanceStatusSchema = z.enum([
  "PRESENT",
  "SICK",
  "PERMIT",
  "ABSENT",
  "LATE",
  "DISPENSATION",
]);

export const saveClassAttendanceSchema = z.object({
  classGroupId: z.uuid(),
  date: dateKeySchema,
  entries: z
    .array(
      z.object({
        studentId: z.uuid(),
        enrollmentId: z.uuid(),
        status: attendanceStatusSchema,
        note: z.string().trim().max(240).optional().or(z.literal("")),
      })
    )
    .min(1, "Minimal satu siswa harus dikirim."),
});

export type SaveClassAttendanceInput = z.infer<typeof saveClassAttendanceSchema>;

export const createLeaveRequestSchema = z.object({
  classGroupId: z.uuid(),
  studentId: z.uuid("Pilih siswa."),
  type: z.enum(["SICK", "PERMIT"]),
  dateFrom: dateKeySchema,
  dateTo: dateKeySchema,
  reason: z.string().trim().min(3, "Alasan izin minimal 3 karakter.").max(300),
  autoApprove: z.boolean().default(true),
});

export type CreateLeaveRequestInput = z.infer<typeof createLeaveRequestSchema>;

export const reviewLeaveRequestSchema = z.object({
  leaveRequestId: z.uuid(),
  decision: z.enum(["APPROVED", "REJECTED"]),
  reviewNote: z.string().trim().max(240).optional().or(z.literal("")),
});

export type ReviewLeaveRequestInput = z.infer<typeof reviewLeaveRequestSchema>;
