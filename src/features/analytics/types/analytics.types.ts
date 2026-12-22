import type {
  EducationLevel,
  InsightStatus,
  Severity,
} from "@/generated/prisma/client";

export interface AttendanceDayPoint {
  date: string;
  label: string;
  present: number;
  sick: number;
  permit: number;
  absent: number;
  ratePercent: number;
}

export interface AttendanceRiskStudent {
  studentId: string;
  fullName: string;
  className: string;
  absentCount: number;
  sickOrPermitCount: number;
  presentRatePercent: number;
}

export interface SubjectDistributionItem {
  subjectId: string;
  subjectName: string;
  totalScores: number;
  averageScore: number | null;
  belowKktpCount: number;
  bbCount: number;
  mbCount: number;
  bshCount: number;
  bsbCount: number;
}

export interface ClassReportProgressItem {
  classGroupId: string;
  className: string;
  gradeLevelName: string;
  totalStudents: number;
  draftCount: number;
  inReviewCount: number;
  submittedCount: number;
  approvedCount: number;
  publishedCount: number;
}

export interface WeakObjectiveItem {
  objectiveId: string;
  code: string;
  description: string;
  subjectName: string;
  gradeLevelName: string;
  belowThresholdCount: number;
  totalRatedCount: number;
  strugglingRatePercent: number;
}

export interface EwsInsightItem {
  id: string;
  studentId: string | null;
  studentName: string;
  className: string;
  severity: Severity;
  status: InsightStatus;
  title: string;
  explanation: string;
  riskScore: number;
  factors: string[];
  recommendations: string[];
  createdAt: string;
}

export interface AnalyticsClassFilterOption {
  id: string;
  name: string;
  gradeLevelName: string;
}

export interface AnalyticsAiUsageSummary {
  monthCalls: number;
  monthlyQuota: number;
  totalTokens: number;
  aiEnabled: boolean;
}

export interface AnalyticsWorkspaceData {
  school: {
    id: string;
    name: string;
    level: EducationLevel;
    isEarlyChildhood: boolean;
  };
  activeTermName: string;
  classOptions: AnalyticsClassFilterOption[];
  selectedClassId: string;
  overview: {
    averageAttendanceRate: number;
    totalStudentsEvaluated: number;
    reportPublishedRate: number;
    totalReportCards: number;
    publishedReportCards: number;
    openHighEwsCount: number;
    openMediumEwsCount: number;
  };
  attendanceTrend: AttendanceDayPoint[];
  attendanceRiskStudents: AttendanceRiskStudent[];
  subjectDistribution: SubjectDistributionItem[];
  classReportProgress: ClassReportProgressItem[];
  weakObjectives: WeakObjectiveItem[];
  ewsInsights: EwsInsightItem[];
  aiUsage: AnalyticsAiUsageSummary;
}

export interface AnalyticsAssistantReply {
  answer: string;
  highlights: string[];
  nextActions: string[];
  metricsUsed: string[];
  usedAi: boolean;
}
