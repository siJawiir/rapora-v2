import {
  type Gender,
  type GuardianRelation,
  type Religion,
} from "../../src/generated/prisma/client";

export interface V1SchoolProfile {
  school_profile_id: number;
  school_name: string;
  school_address: string;
  school_phone: string;
  school_email: string;
  school_logo: string;
  governing_body: string | null;
  academic_year_id: number;
  semester_id: number;
  principal_id: number;
  nss: string;
  npsn: string;
  school_province_address: string;
  school_city_address: string;
  school_district_address: string;
  school_village_address: string;
  zip_code: string;
}

export interface V1User {
  user_id: number;
  email: string;
  username: string;
  password: string;
  role: "admin" | "student" | "teacher";
  last_login_at: Date | null;
  status: number;
  deleted_at: Date | null;
}

export interface V1Teacher {
  teacher_id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  nip: string | null;
  nuptk: string | null;
  prefix_title: string | null;
  suffix_title: string | null;
  gender: number;
  birth_place: string;
  birth_date: Date;
  address: string;
  phone: string;
  date_joined: Date;
  status: number;
  deleted_at: Date | null;
}

export interface V1Parent {
  parent_id: number;
  full_name: string;
  phone: string | null;
  address: string | null;
  occupation: string | null;
  relation: number;
  deleted_at: Date | null;
}

export interface V1Student {
  student_id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  nis: string;
  nisn: string;
  gender: number;
  birth_place: string;
  birth_date: Date;
  address: string;
  phone: string;
  enrollment_date: Date;
  status: number;
  child_order: number | null;
  religion_id: number | null;
  parent_id: number | null;
  deleted_at: Date | null;
}

export interface V1AcademicYear {
  academic_year_id: number;
  start_year: number;
  end_year: number;
  label: string;
  status: number;
  deleted_at: Date | null;
}

export interface V1Semester {
  semester_id: number;
  academic_year_id: number;
  name: string;
  start_date: Date;
  end_date: Date;
  status: number;
  deleted_at: Date | null;
}

export interface V1GradeLevel {
  grade_level_id: number;
  name: string;
  description: string | null;
  status: number;
  deleted_at: Date | null;
}

export interface V1ClassAcademicYear {
  class_academic_year_id: number;
  class_id: number;
  class_name: string;
  homeroom_teacher_id: number;
  academic_year_id: number;
  capacity: number;
  status: number;
  deleted_at: Date | null;
}

export interface V1StudentClass {
  student_class_id: number;
  student_id: number;
  class_academic_year_id: number;
  academic_year_id: number;
  enrollment_date: Date;
  status: number;
  deleted_at: Date | null;
}

export interface V1Subject {
  subject_id: number;
  subject_name: string;
  subject_code: string;
  description: string | null;
  status: number;
  deleted_at: Date | null;
}

export interface V1Indicator {
  indicator_id: number;
  subject_id: number;
  indicator_code: string;
  indicator_name: string;
  description: string | null;
  status: number;
  deleted_at: Date | null;
}

export interface V1TeacherSubject {
  teacher_subject_id: number;
  subject_id: number;
  teacher_id: number;
  semester_id: number;
  academic_year_id: number;
  status: number;
  deleted_at: Date | null;
}

export interface V1StudentAssessment {
  student_assessment_id: number;
  student_class_id: number;
  student_id: number;
  class_academic_year_id: number;
  academic_year_id: number;
  teacher_subject_id: number;
  subject_id: number;
  teacher_id: number;
  semester_id: number;
  indicator_id: number;
  score: number;
  updated_at: Date;
}

export interface V1StudentRaport {
  student_raport_id: number;
  student_class_id: number;
  student_id: number;
  class_academic_year_id: number;
  academic_year_id: number;
  teacher_subject_id: number;
  subject_id: number;
  teacher_id: number;
  semester_id: number;
  final_score: number | null;
  grade: string | null;
  narrative: string | null;
  updated_at: Date;
  deleted_at: Date | null;
}

export interface V1HealthRecord {
  id: number;
  student_id: number;
  semester_id: number;
  phase_name: string | null;
  student_weight: number | null;
  student_height: number | null;
}

export interface V1AbsentRecord {
  id: number;
  student_id: number;
  semester_id: number;
  sick: number;
  permission: number;
  absent: number;
}

export interface V1File {
  id: number;
  filename: string;
  url: string;
  mime: string;
  size: number;
  module: string;
  entityId: number;
  created_at: Date;
}

export function normalizePgUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl.trim());
  const sslMode = parsed.searchParams.get("sslmode");
  if (
    !parsed.searchParams.has("uselibpqcompat") &&
    sslMode !== null &&
    ["prefer", "require", "verify-ca"].includes(sslMode)
  ) {
    parsed.searchParams.set("sslmode", "verify-full");
  }
  return parsed.toString();
}

export function cleanOptionalText(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (trimmed.length === 0 || trimmed === "-") return null;
  return trimmed;
}

export function buildFullName(
  first: string | null | undefined,
  last: string | null | undefined,
  fallback: string
): string {
  const joined = `${first ?? ""} ${last ?? ""}`.trim().replace(/\s+/g, " ");
  return joined.length > 0 ? joined : fallback;
}

export function mapGender(gender: number): Gender {
  return gender === 1 ? "L" : "P";
}

export function mapGuardianRelation(relation: number): GuardianRelation {
  if (relation === 2) return "IBU";
  if (relation === 3) return "WALI";
  return "AYAH";
}

export function mapReligion(name: string | null | undefined): Religion | null {
  if (!name) return null;
  const lower = name.trim().toLowerCase();
  if (lower.includes("islam")) return "ISLAM";
  if (lower.includes("katolik")) return "KATOLIK";
  if (lower.includes("protestan") || lower.includes("kristen")) return "KRISTEN";
  if (lower.includes("hindu")) return "HINDU";
  if (lower.includes("budha") || lower.includes("buddha")) return "BUDDHA";
  if (lower.includes("konghucu")) return "KONGHUCU";
  return null;
}

export function extractR2Key(url: string, fileId: number, filename: string): string {
  try {
    const parsed = new URL(url);
    const decoded = decodeURIComponent(parsed.pathname).replace(/^\/+/, "");
    return decoded.length > 0 ? decoded : `v1/${fileId}/${filename}`;
  } catch {
    return `v1/${fileId}/${filename}`;
  }
}

export function chunkArray<T>(items: readonly T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}
