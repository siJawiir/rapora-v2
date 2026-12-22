import "server-only";
import { headers } from "next/headers";
import { cache } from "react";
import { auth } from "@/server/auth/auth";
import type { AuthzContext } from "@/server/authz/permissions";
import { prisma } from "@/server/db/prisma";

export interface ServerAuthContext extends AuthzContext {
  user: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
  };
  school: {
    id: string;
    name: string;
    slug: string;
    level: string;
    isMadrasah: boolean;
  };
  roleKeys: string[];
  roleNames: string[];
}

export const getServerSession = cache(
  async (): Promise<Awaited<ReturnType<typeof auth.api.getSession>>> => {
    const hdrs = await headers();
    return auth.api.getSession({ headers: hdrs });
  }
);

function resolveActiveSchoolId(
  memberships: { schoolId: string }[],
  requestedSchoolId?: string,
  sessionSchoolId?: string | null
): string {
  if (
    requestedSchoolId &&
    memberships.some((m) => m.schoolId === requestedSchoolId)
  ) {
    return requestedSchoolId;
  }
  if (
    sessionSchoolId &&
    memberships.some((m) => m.schoolId === sessionSchoolId)
  ) {
    return sessionSchoolId;
  }
  return memberships[0].schoolId;
}

/**
 * Mengambil konteks autentikasi + otorisasi lengkap (tenant aktif, izin gabungan,
 * dan cakupan kontekstual berbasis role). Di-memoize per request via `React.cache()`.
 */
export const getServerAuthContext = cache(
  async (requestedSchoolId?: string): Promise<ServerAuthContext | null> => {
    const session = await getServerSession();
    if (!session?.user) return null;

    const memberships = await prisma.membership.findMany({
      where: {
        userId: session.user.id,
        status: "ACTIVE",
      },
      select: {
        schoolId: true,
        role: { select: { key: true, name: true, permissions: true } },
        school: {
          select: {
            id: true,
            name: true,
            slug: true,
            level: true,
            isMadrasah: true,
          },
        },
      },
    });

    if (memberships.length === 0) return null;

    const rawSession = session.session as { activeSchoolId?: string | null };
    const activeSchoolId = resolveActiveSchoolId(
      memberships,
      requestedSchoolId,
      rawSession.activeSchoolId
    );

    const schoolMemberships = memberships.filter(
      (m) => m.schoolId === activeSchoolId
    );
    if (schoolMemberships.length === 0) return null;

    const permissions = Array.from(
      new Set(schoolMemberships.flatMap((m) => m.role.permissions))
    );
    const roleKeys = schoolMemberships.map((m) => m.role.key);
    const roleNames = schoolMemberships.map((m) => m.role.name);
    const school = schoolMemberships[0].school;

    const isStudentRole = roleKeys.includes("STUDENT");
    const isGuardianRole = roleKeys.includes("GUARDIAN");
    const hasStaffRole = roleKeys.some(
      (k) => k !== "STUDENT" && k !== "GUARDIAN"
    );

    const [staff, student, guardians] = await Promise.all([
      hasStaffRole
        ? prisma.staff.findFirst({
            where: { userId: session.user.id, schoolId: activeSchoolId },
            select: {
              id: true,
              homeroomClasses: {
                where: { academicYear: { status: { not: "CLOSED" } } },
                select: { id: true },
              },
              teachingAssignments: {
                where: { academicYear: { status: { not: "CLOSED" } } },
                select: { id: true },
              },
            },
          })
        : Promise.resolve(null),
      isStudentRole
        ? prisma.student.findFirst({
            where: { userId: session.user.id, schoolId: activeSchoolId },
            select: { id: true },
          })
        : Promise.resolve(null),
      isGuardianRole
        ? prisma.guardian.findMany({
            where: { userId: session.user.id, schoolId: activeSchoolId },
            select: {
              id: true,
              students: { select: { studentId: true } },
            },
          })
        : Promise.resolve([]),
    ]);

    const linkedStudentIds = guardians.flatMap((g) =>
      g.students.map((s) => s.studentId)
    );

    return {
      userId: session.user.id,
      schoolId: activeSchoolId,
      permissions,
      roleKeys,
      roleNames,
      staffId: staff?.id ?? null,
      studentId: student?.id ?? null,
      guardianId: guardians[0]?.id ?? null,
      linkedStudentIds,
      homeroomClassGroupIds: staff?.homeroomClasses.map((c) => c.id) ?? [],
      teachingAssignmentIds: staff?.teachingAssignments.map((t) => t.id) ?? [],
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      },
      school,
    };
  }
);
