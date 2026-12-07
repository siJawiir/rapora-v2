import type { StudentTableRow } from "@/features/students/schemas/student.schemas";
import { sortStudentEnrollments } from "@/features/students/utils/enrollment-sort";
import type { Prisma } from "@/generated/prisma/client";
import { decryptSensitive, maskNik } from "@/server/crypto/encryption";
import { prisma } from "@/server/db/prisma";

function safeMaskNik(encrypted: string | null): string {
  if (!encrypted) return "-";
  try {
    return maskNik(decryptSensitive(encrypted));
  } catch {
    return "****************";
  }
}

export async function getStudentsList(
  schoolId: string,
  activeAcademicYearId?: string | null
): Promise<StudentTableRow[]> {
  const rows = await prisma.student.findMany({
    where: { schoolId, deletedAt: null },
    include: {
      enrollments: {
        where: {
          ...(activeAcademicYearId
            ? { academicYearId: activeAcademicYearId }
            : {}),
          status: "ACTIVE",
        },
        include: {
          classGroup: { select: { id: true, name: true } },
        },
        take: 1,
      },
      guardians: {
        include: {
          guardian: { select: { id: true, fullName: true, phone: true } },
        },
        orderBy: { isPrimary: "desc" },
      },
    },
    orderBy: [{ status: "asc" }, { fullName: "asc" }],
  });

  return rows.map((s) => {
    const primaryGuardian = s.guardians.at(0);
    return {
      id: s.id,
      fullName: s.fullName,
      nickname: s.nickname,
      nis: s.nis,
      nisn: s.nisn,
      maskedNik: safeMaskNik(s.nikEncrypted),
      gender: s.gender,
      birthPlace: s.birthPlace,
      birthDate: s.birthDate.toISOString().slice(0, 10),
      religion: s.religion ?? "ISLAM",
      address: s.address,
      phone: s.phone,
      entryType: s.entryType,
      previousSchool: s.previousSchool,
      status: s.status,
      hasAccount: Boolean(s.userId),
      activeClassName: s.enrollments.at(0)?.classGroup.name ?? null,
      activeClassId: s.enrollments.at(0)?.classGroup.id ?? null,
      primaryGuardianName: primaryGuardian?.guardian.fullName ?? null,
      primaryGuardianPhone: primaryGuardian?.guardian.phone ?? null,
    };
  });
}

type StudentDetailPayload = Prisma.StudentGetPayload<{
  include: {
    guardians: { include: { guardian: true } };
    enrollments: {
      include: {
        academicYear: { select: { name: true; startYear: true; status: true } };
        classGroup: {
          select: {
            id: true;
            name: true;
            gradeLevel: { select: { name: true; phase: true } };
          };
        };
      };
    };
  };
}>;

export type StudentDetailResult = (StudentDetailPayload & { maskedNik: string }) | null;

export async function getStudentDetail(
  schoolId: string,
  studentId: string
): Promise<StudentDetailResult> {
  const student = await prisma.student.findFirst({
    where: { id: studentId, schoolId, deletedAt: null },
    include: {
      guardians: {
        include: { guardian: true },
        orderBy: { isPrimary: "desc" },
      },
      enrollments: {
        include: {
          academicYear: {
            select: { name: true, startYear: true, status: true },
          },
          classGroup: {
            select: {
              id: true,
              name: true,
              gradeLevel: { select: { name: true, phase: true } },
            },
          },
        },
        orderBy: [
          { academicYear: { startYear: "desc" } },
          { joinedAt: "desc" },
        ],
      },
    },
  });

  if (!student) return null;

  return {
    ...student,
    enrollments: sortStudentEnrollments(student.enrollments),
    maskedNik: safeMaskNik(student.nikEncrypted),
  };
}
