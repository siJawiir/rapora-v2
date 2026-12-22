import type {
  BatchStatus,
  DecisionStatus,
  EducationLevel,
  Gender,
  GraduationResult,
  PeriodStatus,
  PhaseCode,
  PromotionResult,
  StudentStatus,
  TransferDirection,
} from "@/generated/prisma/client";

export interface AcademicYearOption {
  id: string;
  name: string;
  startYear: number;
  endYear: number;
  status: PeriodStatus;
}

export interface GradeLevelOption {
  id: string;
  name: string;
  numericLevel: number;
  phase: PhaseCode;
  isFinal: boolean;
  order: number;
}

export interface ClassGroupOption {
  id: string;
  name: string;
  gradeLevelId: string;
  gradeLevelName: string;
  phase: PhaseCode;
  isFinalGrade: boolean;
  homeroomStaffName: string | null;
  studentCount: number;
}

export interface PromotionRowItem {
  decisionId: string | null;
  studentId: string;
  enrollmentId: string;
  fullName: string;
  nis: string | null;
  nisn: string | null;
  attendancePercent: number | null;
  averageScore: number | null;
  belowKktpCount: number;
  needsDiscussion: boolean;
  discussionReasons: string[];
  proposed: PromotionResult | null;
  decision: PromotionResult | null;
  toGradeLevelId: string | null;
  toGradeLevelName: string | null;
  note: string | null;
  status: DecisionStatus | null;
}

export interface RolloverPreviewData {
  sourceYear: AcademicYearOption | null;
  gradeSubjectsCount: number;
  classGroupsCount: number;
  teachingAssignmentsCount: number;
  finalizedPromotionsCount: number;
  pendingPromotionsCount: number;
  suggestedNewYearName: string;
  suggestedStartYear: number;
  suggestedEndYear: number;
}

export interface TkaResultItem {
  id: string;
  subjectName: string;
  score: number;
  category: string | null;
  certificateNo: string | null;
}

export interface GraduateRowItem {
  id: string;
  studentId: string;
  fullName: string;
  nis: string | null;
  nisn: string | null;
  className: string | null;
  result: GraduationResult;
  finalAverage: number | null;
  sklNumber: string | null;
  diplomaNumber: string | null;
  nextSchool: string | null;
  notes: string | null;
  tkaResults: TkaResultItem[];
}

export interface GraduationBatchItem {
  id: string;
  name: string;
  status: BatchStatus;
  graduationDate: string | null;
  createdAt: string;
  graduates: GraduateRowItem[];
}

export interface AlumniRowItem {
  studentId: string;
  fullName: string;
  nis: string | null;
  nisn: string | null;
  gender: Gender;
  activity: string | null;
  institution: string | null;
  contact: string | null;
  sklNumber: string | null;
  graduationYear: string | null;
}

export interface TransferRowItem {
  id: string;
  studentId: string;
  studentName: string;
  nis: string | null;
  direction: TransferDirection;
  date: string;
  otherSchool: string;
  reason: string | null;
  letterNumber: string | null;
  studentStatus: StudentStatus;
}

export interface ActiveStudentOption {
  id: string;
  fullName: string;
  nis: string | null;
  className: string | null;
}

export interface GraduationWorkspaceData {
  school: {
    id: string;
    name: string;
    level: EducationLevel;
    city: string | null;
    isEarlyChildhood: boolean;
  };
  academicYears: AcademicYearOption[];
  activeAcademicYear: AcademicYearOption | null;
  gradeLevels: GradeLevelOption[];
  nonFinalClasses: ClassGroupOption[];
  finalClasses: ClassGroupOption[];
  allActiveClasses: ClassGroupOption[];
  selectedClassId: string | null;
  promotionRows: PromotionRowItem[];
  rolloverPreview: RolloverPreviewData;
  graduationBatches: GraduationBatchItem[];
  alumniRows: AlumniRowItem[];
  transfers: TransferRowItem[];
  activeStudents: ActiveStudentOption[];
  counts: {
    batches: number;
    alumni: number;
    transfers: number;
  };
}

export interface CertificateSubjectSummary {
  code: string;
  name: string;
  finalScore: number | null;
  predicate: string | null;
  description: string | null;
}

export interface PrintableGraduationCertificateData {
  batch: {
    id: string;
    name: string;
    status: BatchStatus;
    graduationDate: string | null;
    academicYearName: string;
  };
  graduate: {
    id: string;
    result: GraduationResult;
    finalAverage: number | null;
    sklNumber: string | null;
    diplomaNumber: string | null;
    nextSchool: string | null;
    notes: string | null;
  };
  student: {
    fullName: string;
    nis: string | null;
    nisn: string | null;
    gender: Gender;
    birthPlace: string | null;
    birthDate: string;
    className: string | null;
    phase: PhaseCode;
  };
  school: {
    name: string;
    npsn: string | null;
    address: string;
    city: string | null;
    level: EducationLevel;
    governingBody: string | null;
    foundationName: string | null;
    phone: string | null;
    email: string | null;
    principalName: string | null;
    principalNip: string | null;
    isEarlyChildhood: boolean;
  };
  subjects: CertificateSubjectSummary[];
  tkaResults: TkaResultItem[];
}

export interface PrintableTransferLetterData {
  transfer: {
    id: string;
    direction: TransferDirection;
    date: string;
    otherSchool: string;
    reason: string | null;
    letterNumber: string | null;
  };
  student: {
    fullName: string;
    nis: string | null;
    nisn: string | null;
    gender: Gender;
    birthPlace: string | null;
    birthDate: string;
    className: string | null;
    address: string | null;
  };
  school: {
    name: string;
    npsn: string | null;
    address: string;
    city: string | null;
    governingBody: string | null;
    foundationName: string | null;
    phone: string | null;
    email: string | null;
    principalName: string | null;
    principalNip: string | null;
  };
}
