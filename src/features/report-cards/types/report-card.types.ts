import type { ReportCardWorkflowStatus } from "@/features/report-cards/workflow";
import type { ReportCardSubjectPhoto } from "@/lib/subject-photo-helpers";

export interface ReportPeriodOption {
  id: string;
  termId: string;
  type: "MID_TERM" | "END_TERM" | "END_YEAR";
  name: string;
  inputStart: string;
  inputEnd: string;
  issueDate: string;
  issuePlace: string;
  status: "DRAFT" | "OPEN" | "LOCKED" | "PUBLISHED" | "ARCHIVED";
}

export interface ReportClassOption {
  id: string;
  name: string;
  gradeLevelId: string;
  gradeLevelName: string;
  gradeOrder: number;
  phase: string;
  homeroomStaffName: string | null;
  isHomeroom: boolean;
  studentCount: number;
  compiledCount: number;
  publishedCount: number;
}

export interface MyTeachingSubmissionItem {
  teachingAssignmentId: string;
  classGroupId: string;
  classGroupName: string;
  subjectName: string;
  assessmentCount: number;
  submissionStatus: SubjectSubmissionItem["submissionStatus"];
}

export interface SubjectSubmissionItem {
  teachingAssignmentId: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  staffName: string;
  assessmentCount: number;
  submissionStatus:
    | "NOT_STARTED"
    | "IN_PROGRESS"
    | "SUBMITTED"
    | "REVISION_REQUESTED"
    | "LOCKED";
  submittedAt: string | null;
  revisionNote: string | null;
}

export interface ReportCardSubjectItem {
  id: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  reportOrder: number;
  finalScore: number | null;
  predicate: string | null;
  description: string | null;
  kkm: number | null;
  knowledgeScore: number | null;
  knowledgePredicate: string | null;
  knowledgeDescription: string | null;
  skillScore: number | null;
  skillPredicate: string | null;
  skillDescription: string | null;
  descriptionSource: "AUTO" | "AI" | "MANUAL" | "AI_EDITED";
  photos?: ReportCardSubjectPhoto[];
}

export interface ReportCardExtracurricularItem {
  id: string;
  extracurricularId: string;
  name: string;
  predicate: string;
  description: string | null;
}

export interface ReportCardItem {
  id: string;
  studentId: string;
  enrollmentId: string;
  rollNumber: number | null;
  fullName: string;
  nis: string | null;
  nisn: string | null;
  gender: "L" | "P";
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  status: ReportCardWorkflowStatus;
  version: number;
  homeroomNote: string | null;
  spiritualPredicate: string | null;
  spiritualDescription: string | null;
  socialPredicate: string | null;
  socialDescription: string | null;
  sickDays: number | null;
  permitDays: number | null;
  absentDays: number | null;
  heightCm?: number | null;
  weightKg?: number | null;
  verificationCode: string | null;
  approvedByName: string | null;
  publishedAt: string | null;
  acknowledgementCount: number;
  cocurricularDescription: string | null;
  subjects: ReportCardSubjectItem[];
  extracurriculars: ReportCardExtracurricularItem[];
}

export interface ReportCardsWorkspaceData {
  periods: ReportPeriodOption[];
  activePeriod: ReportPeriodOption | null;
  classGroups: ReportClassOption[];
  activeClassGroup: ReportClassOption | null;
  subjectSubmissions: SubjectSubmissionItem[];
  myTeachingSubmissions: MyTeachingSubmissionItem[];
  reportCards: ReportCardItem[];
  uncompiledStudentCount: number;
}

export interface PrintableReportCardData {
  reportCard: ReportCardItem;
  period: ReportPeriodOption;
  academicYearName: string;
  termName: string;
  termType: "GANJIL" | "GENAP";
  studentMeta: {
    nickname: string | null;
    birthPlace: string | null;
    birthDate: string | null;
    heightCm: number | null;
    weightKg: number | null;
  };
  classGroup: {
    id: string;
    name: string;
    gradeLevelName: string;
    phase: string;
    homeroomStaffName: string | null;
    homeroomStaffNip: string | null;
  };
  school: {
    name: string;
    npsn: string | null;
    address: string;
    city: string | null;
    level: string;
    isMadrasah: boolean;
    governingBody: string | null;
    foundationName: string | null;
    phone: string | null;
    email: string | null;
    website: string | null;
    accreditation: string | null;
    logoUrl: string | null;
    principalName: string | null;
    principalNip: string | null;
  };
}

export interface PublicVerificationData {
  valid: boolean;
  verificationCode: string;
  schoolName?: string;
  academicYearName?: string;
  termName?: string;
  periodName?: string;
  className?: string;
  maskedStudentName?: string;
  version?: number;
  publishedAt?: string | null;
}
