import type { SubjectPhotoItem } from "@/lib/subject-photo-helpers";

export interface HomeroomClassCardItem {
  id: string;
  name: string;
  gradeLevelName: string;
  phase: string;
  studentCount: number;
  assignmentCount: number;
  todayRecordedCount: number;
  pendingLeaveCount: number;
}

export interface TeachingAssignmentCardItem {
  id: string;
  isMine: boolean;
  staffId: string;
  staffName: string;
  classGroupId: string;
  classGroupName: string;
  gradeLevelId: string;
  gradeLevelName: string;
  gradeOrder: number;
  phase: string;
  homeroomStaffName: string | null;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  subjectKind: string;
  studentCount: number;
  objectiveCount: number;
  assessmentCount: number;
}

export interface TeachingHubData {
  homeroomClasses: HomeroomClassCardItem[];
  assignments: TeachingAssignmentCardItem[];
}

export interface TeachingStudentAttendanceStats {
  present: number;
  sick: number;
  permit: number;
  absent: number;
  late: number;
  dispensation: number;
  total: number;
}

export interface TeachingStudentRowItem {
  enrollmentId: string;
  studentId: string;
  rollNumber: number | null;
  fullName: string;
  nis: string | null;
  nisn: string | null;
  gender: "L" | "P";
  attendance: TeachingStudentAttendanceStats;
}

export interface TeachingObjectiveItem {
  id: string;
  code: string;
  description: string;
  shortDescription: string | null;
  domain: "GENERAL" | "KI3_KNOWLEDGE" | "KI4_SKILL";
  kktp: number | null;
  termType: "GANJIL" | "GENAP" | null;
  order: number;
  source: string;
}

export interface TeachingAssessmentPreviewItem {
  id: string;
  title: string;
  purpose: "FORMATIVE" | "SUMMATIVE";
  technique: string;
  date: string;
  maxScore: number;
  scoredCount: number;
  objectiveCodes: string[];
}

export interface TeachingAssignmentDetailData {
  id: string;
  staffId: string;
  staffName: string;
  academicYearName: string;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  classGroup: {
    id: string;
    name: string;
    gradeLevelId: string;
    gradeLevelName: string;
    phase: string;
    homeroomStaffName: string | null;
  };
  parallelClassNames: string[];
  subject: {
    id: string;
    code: string;
    name: string;
    kind: string;
  };
  students: TeachingStudentRowItem[];
  objectives: TeachingObjectiveItem[];
  assessments: TeachingAssessmentPreviewItem[];
  overallAttendanceRate: number | null;
  isEarlyChildhood: boolean;
  documentationPhotos: SubjectPhotoItem[];
}
