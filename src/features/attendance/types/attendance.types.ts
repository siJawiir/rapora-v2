import type {
  AttendanceStatusValue,
  StudentAttendanceRecapRow,
} from "@/features/attendance/utils/attendance-helpers";

export interface AttendanceClassOption {
  id: string;
  name: string;
  gradeLevelName: string;
  gradeOrder: number;
  homeroomStaffName: string | null;
  isHomeroom: boolean;
}

export interface DailyAttendanceRowItem {
  studentId: string;
  enrollmentId: string;
  rollNumber: number | null;
  fullName: string;
  nis: string | null;
  gender: "L" | "P";
  savedStatus: AttendanceStatusValue | null;
  note: string;
  source: "MANUAL" | "LEAVE_REQUEST" | "QR" | "IMPORT" | null;
  hasApprovedLeaveToday: boolean;
}

export interface LeaveRequestItem {
  id: string;
  studentId: string;
  studentName: string;
  studentNis: string | null;
  type: "SICK" | "PERMIT";
  dateFrom: string;
  dateTo: string;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  requestedByName: string;
  reviewedByName: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
}

export interface AttendanceMonthOption {
  value: string;
  label: string;
}

export interface AttendancePageData {
  classGroups: AttendanceClassOption[];
  activeClassGroup: AttendanceClassOption | null;
  dateKey: string;
  monthKey: string;
  monthOptions: AttendanceMonthOption[];
  dailyRows: DailyAttendanceRowItem[];
  hasSavedAnyDaily: boolean;
  recapRows: StudentAttendanceRecapRow[];
  leaveRequests: LeaveRequestItem[];
  pendingLeavesCount: number;
}
