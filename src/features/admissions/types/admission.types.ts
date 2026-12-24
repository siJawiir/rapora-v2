import type {
  AdmissionPeriodStatus,
  AdmissionTrackType,
  ApplicationStatus,
  DocStatus,
  EducationLevel,
  Gender,
} from "@/generated/prisma/client";

export interface RequiredDocRule {
  type: string;
  label: string;
  required: boolean;
}

export interface AdmissionTrackItem {
  id: string;
  type: AdmissionTrackType;
  name: string;
  quotaPercent: number;
  quotaCount: number;
  filledCount: number;
  verifiedCount: number;
  acceptedCount: number;
}

export interface AdmissionPeriodItem {
  id: string;
  academicYearId: string;
  academicYearName: string;
  gradeLevelId: string;
  gradeLevelName: string;
  name: string;
  slug: string;
  capacity: number;
  openAt: string;
  closeAt: string;
  status: AdmissionPeriodStatus;
  requiredDocuments: RequiredDocRule[];
  totalApplications: number;
  verifiedApplications: number;
  acceptedApplications: number;
  tracks: AdmissionTrackItem[];
}

export interface ApplicantDocumentItem {
  id: string;
  type: string;
  label: string;
  fileId: string;
  filename: string;
  mime: string;
  size: number;
  status: DocStatus;
  note: string | null;
}

export interface ApplicantStatusLogItem {
  id: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  note: string | null;
  actorName: string | null;
  createdAt: string;
}

export interface GuardianJsonData {
  fullName: string;
  relationship: "AYAH" | "IBU" | "WALI";
  phone: string;
  email: string | null;
  occupation: string | null;
}

export interface ApplicantRowItem {
  id: string;
  registrationNumber: string;
  periodId: string;
  trackId: string;
  trackType: AdmissionTrackType;
  trackName: string;
  fullName: string;
  maskedNik: string;
  nisn: string | null;
  gender: Gender;
  birthPlace: string;
  birthDate: string;
  ageLabel: string;
  ageEligible: boolean;
  ageMessage: string;
  previousSchool: string | null;
  address: string;
  distanceMeters: number | null;
  guardian: GuardianJsonData;
  achievementScore: number | null;
  score: number | null;
  rank: number | null;
  status: ApplicationStatus;
  submittedAt: string | null;
  decisionNote: string | null;
  convertedStudentId: string | null;
  documents: ApplicantDocumentItem[];
  statusLogs: ApplicantStatusLogItem[];
}

export interface AdmissionSelectOption {
  id: string;
  name: string;
  detail?: string;
}

export interface AdmissionsWorkspaceData {
  school: {
    id: string;
    slug: string;
    name: string;
    level: EducationLevel;
    city: string | null;
    hasCoordinates: boolean;
  };
  academicYears: AdmissionSelectOption[];
  gradeLevels: AdmissionSelectOption[];
  activeClasses: AdmissionSelectOption[];
  periods: AdmissionPeriodItem[];
  selectedPeriod: AdmissionPeriodItem | null;
  applicants: ApplicantRowItem[];
}

export interface PublicSpmbPeriodOption {
  id: string;
  name: string;
  slug: string;
  gradeLevelName: string;
  academicYearName: string;
  capacity: number;
  openAt: string;
  closeAt: string;
  requiredDocuments: RequiredDocRule[];
  tracks: {
    id: string;
    type: AdmissionTrackType;
    name: string;
    quotaCount: number;
    submittedCount: number;
  }[];
}

export interface PublicSpmbSchoolData {
  school: {
    id: string;
    slug: string;
    name: string;
    level: EducationLevel;
    city: string | null;
    address: string;
    phone: string | null;
    latitude: number | null;
    longitude: number | null;
  };
  openPeriods: PublicSpmbPeriodOption[];
}

export interface PublicStatusLookupResult {
  registrationNumber: string;
  fullName: string;
  periodName: string;
  trackName: string;
  gradeLevelName: string;
  status: ApplicationStatus;
  submittedAt: string | null;
  decisionNote: string | null;
  rank: number | null;
  documents: {
    id: string;
    type: string;
    label: string;
    status: DocStatus;
    note: string | null;
  }[];
  logs: {
    toStatus: ApplicationStatus;
    note: string | null;
    createdAt: string;
  }[];
}

export interface AiConsistencyIssue {
  severity: "INFO" | "WARNING" | "HIGH";
  title: string;
  detail: string;
}

export interface AiConsistencyReport {
  overallRisk: "LOW" | "MEDIUM" | "HIGH";
  ageSummary: string;
  documentsSummary: string;
  duplicateCount: number;
  recommendation: string;
  aiSummary: string | null;
  issues: AiConsistencyIssue[];
  usedAi: boolean;
}
