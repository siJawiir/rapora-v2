import type { HabitCode } from "@/features/portal/utils/habit-helpers";
import type { ReportCardSubjectPhoto } from "@/lib/subject-photo-helpers";

export interface PortalStudentOption {
  id: string;
  fullName: string;
  nis: string | null;
  classGroupId: string | null;
  classGroupName: string | null;
  homeroomStaffName: string | null;
  homeroomUserId: string | null;
}

export interface PortalAnnouncementItem {
  id: string;
  title: string;
  body: string;
  isPinned: boolean;
  publishAt: string;
}

export interface PortalOverviewData {
  attendanceRate: number | null;
  attendanceTotal: number;
  habitPercent: number;
  habitCompletedChecks: number;
  publishedReportsCount: number;
  announcements: PortalAnnouncementItem[];
}

export interface PortalReportCardItem {
  id: string;
  periodName: string;
  periodType: string;
  academicYearName: string;
  termName: string;
  version: number;
  publishedAt: string | null;
  verificationCode: string | null;
  homeroomNote: string | null;
  sickDays: number | null;
  permitDays: number | null;
  absentDays: number | null;
  cocurricularDescription: string | null;
  isAcknowledgedByMe: boolean;
  myComment: string | null;
  subjects: {
    id: string;
    subjectName: string;
    finalScore: number | null;
    predicate: string | null;
    description: string | null;
    knowledgeScore: number | null;
    skillScore: number | null;
    photos?: ReportCardSubjectPhoto[];
  }[];
  extracurriculars: {
    id: string;
    name: string;
    predicate: string;
  }[];
}

export interface PortalAttendanceData {
  stats: {
    present: number;
    sick: number;
    permit: number;
    absent: number;
    late: number;
    total: number;
    rate: number | null;
  };
  recentAttendances: {
    id: string;
    date: string;
    status: string;
    note: string | null;
  }[];
  leaveRequests: {
    id: string;
    type: "SICK" | "PERMIT";
    dateFrom: string;
    dateTo: string;
    reason: string;
    status: "PENDING" | "APPROVED" | "REJECTED";
  }[];
}

export interface PortalHabitsData {
  dateKey: string;
  doneCodesToday: HabitCode[];
  weeklyPercent: number;
  weeklyCompletedChecks: number;
  weeklyPossibleChecks: number;
  weeklyActiveDays: number;
}

export interface PortalThreadItem {
  id: string;
  subject: string;
  lastMessageAt: string;
  messages: {
    id: string;
    senderId: string;
    senderName: string;
    body: string;
    createdAt: string;
  }[];
}
