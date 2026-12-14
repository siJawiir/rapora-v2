import type { GradingPolicyConfig } from "@/features/assessment/engine/grading-types";
import type { SubjectPhotoItem } from "@/lib/subject-photo-helpers";

export type GradebookViewMode = "focused" | "matrix" | "photos";

export interface AssessmentAssignmentOption {
  id: string;
  isMine: boolean;
  staffId: string;
  staffName: string;
  classGroupId: string;
  classGroupName: string;
  gradeLevelId: string;
  gradeLevelName: string;
  gradeOrder: number;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  subjectKind: string;
  studentCount: number;
  assessmentCount: number;
  gradedProgressPercent: number;
}

export interface GradebookObjectiveOption {
  id: string;
  code: string;
  description: string;
  kktp: number | null;
  domain: "GENERAL" | "KI3_KNOWLEDGE" | "KI4_SKILL";
}

export interface GradebookAssessmentCol {
  id: string;
  templateId?: string | null;
  title: string;
  purpose: "FORMATIVE" | "SUMMATIVE";
  domain: "GENERAL" | "KI3_KNOWLEDGE" | "KI4_SKILL";
  componentKey: string | null;
  technique:
    | "WRITTEN_TEST"
    | "ORAL"
    | "OBSERVATION"
    | "PERFORMANCE"
    | "PRODUCT"
    | "PROJECT"
    | "PORTFOLIO";
  date: string;
  maxScore: number;
  weight: number;
  objectiveIds: string[];
  objectiveCodes: string[];
}

export interface GradebookScoreCell {
  score: number | null;
  qualitative: string | null;
  remedialScore: number | null;
  isExcused: boolean;
}

export interface GradebookStudentRow {
  enrollmentId: string;
  studentId: string;
  rollNumber: number | null;
  fullName: string;
  callName: string;
  nis: string | null;
  gender: "L" | "P";
  scoresByAssessment: Partial<Record<string, GradebookScoreCell>>;
}

export interface ParallelAssignmentOption {
  id: string;
  classGroupId: string;
  classGroupName: string;
  staffName: string;
  isMine: boolean;
}

export interface GradebookPayload {
  assignment: AssessmentAssignmentOption;
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013" | "CUSTOM";
  policy: GradingPolicyConfig;
  kkmOverride: number | null;
  objectives: GradebookObjectiveOption[];
  assessments: GradebookAssessmentCol[];
  students: GradebookStudentRow[];
  parallelAssignments: ParallelAssignmentOption[];
  pendingTemplateCount: number;
  isEarlyChildhood: boolean;
  documentationPhotos: SubjectPhotoItem[];
}

export interface ProfileDimensionOption {
  code: string;
  group: "PROFIL_LULUSAN" | "P5" | "P5RA";
  name: string;
  description: string;
}

export interface CocurricularClassOption {
  id: string;
  name: string;
  gradeLevelName: string;
}

export interface CocurricularActivityItem {
  id: string;
  title: string;
  theme: string | null;
  form: "CROSS_DISCIPLINARY" | "SEVEN_HABITS" | "P5RA" | "OTHER";
  description: string | null;
  classGroupIds: string[];
  dimensionCodes: string[];
  assessedCount: number;
}

export interface CocurricularStudentRow {
  studentId: string;
  rollNumber: number | null;
  fullName: string;
  nis: string | null;
  ratingsByDimension: Partial<Record<string, string>>;
}

export interface CocurricularPageData {
  activities: CocurricularActivityItem[];
  activeActivity: CocurricularActivityItem | null;
  classGroups: CocurricularClassOption[];
  activeClassGroup: CocurricularClassOption | null;
  dimensions: ProfileDimensionOption[];
  students: CocurricularStudentRow[];
}

export interface ExtracurricularOption {
  id: string;
  name: string;
  description: string | null;
  isMandatory: boolean;
  coachStaffId: string | null;
  coachName: string | null;
  externalCoachName: string | null;
  schedule: string | null;
  memberCount: number;
}

export interface ExtracurricularMemberRow {
  memberId: string;
  studentId: string;
  fullName: string;
  nis: string | null;
  classGroupName: string | null;
  predicate: string;
  description: string;
}

export interface ExtracurricularAvailableStudent {
  studentId: string;
  fullName: string;
  nis: string | null;
  classGroupName: string | null;
}

export interface ExtracurricularPageData {
  extracurriculars: ExtracurricularOption[];
  activeExtracurricular: ExtracurricularOption | null;
  staffList: { id: string; fullName: string }[];
  members: ExtracurricularMemberRow[];
  availableStudents: ExtracurricularAvailableStudent[];
}
