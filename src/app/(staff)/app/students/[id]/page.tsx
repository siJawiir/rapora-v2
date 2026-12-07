import { notFound } from "next/navigation";
import { hasAnyPermission } from "@/config/navigation";
import { StudentDetailView } from "@/features/students/components/student-detail-view";
import type { StudentEnrollmentItem } from "@/features/students/components/student-enrollments-card";
import { RELIGION_LABELS } from "@/features/students/constants/student-options";
import {
  getStudentDetail,
  type StudentDetailResult,
} from "@/features/students/repositories/student.repository";
import type { StudentTableRow } from "@/features/students/schemas/student.schemas";
import { formatIndonesianDate } from "@/lib/utils";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

function computeAgeYears(birthDate: Date): number | null {
  if (Number.isNaN(birthDate.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - birthDate.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - birthDate.getUTCMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && now.getUTCDate() < birthDate.getUTCDate())
  ) {
    age -= 1;
  }
  return age >= 0 && age < 100 ? age : null;
}

function toEditableStudentRow(
  student: NonNullable<StudentDetailResult>
): StudentTableRow {
  const activeEnrollment =
    student.enrollments.find((e) => e.status === "ACTIVE") ??
    student.enrollments.at(0);
  const primaryGuardian = student.guardians.at(0)?.guardian;

  return {
    id: student.id,
    fullName: student.fullName,
    nickname: student.nickname,
    nis: student.nis,
    nisn: student.nisn,
    maskedNik: student.maskedNik,
    gender: student.gender,
    birthPlace: student.birthPlace,
    birthDate: student.birthDate.toISOString().slice(0, 10),
    religion: student.religion ?? "ISLAM",
    address: student.address,
    phone: student.phone,
    entryType: student.entryType,
    previousSchool: student.previousSchool,
    status: student.status,
    hasAccount: Boolean(student.userId),
    activeClassName: activeEnrollment?.classGroup.name ?? null,
    activeClassId: activeEnrollment?.classGroup.id ?? null,
    primaryGuardianName: primaryGuardian?.fullName ?? null,
    primaryGuardianPhone: primaryGuardian?.phone ?? null,
  };
}

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.STUDENT_READ,
    PERMISSIONS.STUDENT_MANAGE,
  ]);

  const { id } = await params;
  const student = await getStudentDetail(ctx.schoolId, id);
  if (!student) notFound();

  const canManage = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.STUDENT_MANAGE,
  ]);
  const religionLabel = student.religion
    ? (RELIGION_LABELS[student.religion] ?? student.religion)
    : "-";
  const activeEnrollment =
    student.enrollments.find((e) => e.status === "ACTIVE") ??
    student.enrollments.at(0);

  const enrollmentItems: StudentEnrollmentItem[] = student.enrollments.map(
    (en) => ({
      id: en.id,
      status: en.status,
      rollNumber: en.rollNumber,
      academicYearName: en.academicYear.name,
      classGroupId: en.classGroup.id,
      classGroupName: en.classGroup.name,
      gradeLevelName: en.classGroup.gradeLevel.name,
      phase: en.classGroup.gradeLevel.phase,
    })
  );

  return (
    <StudentDetailView
      student={toEditableStudentRow(student)}
      birthDateFormatted={formatIndonesianDate(student.birthDate)}
      religionLabel={religionLabel}
      activeClass={
        activeEnrollment
          ? {
              id: activeEnrollment.classGroup.id,
              name: activeEnrollment.classGroup.name,
              gradeLevelName: activeEnrollment.classGroup.gradeLevel.name,
            }
          : null
      }
      ageYears={computeAgeYears(student.birthDate)}
      canManage={canManage}
      schoolName={ctx.school.name}
      guardians={student.guardians}
      enrollments={enrollmentItems}
    />
  );
}
