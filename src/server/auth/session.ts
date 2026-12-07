import { headers } from "next/headers";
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

export async function getServerSession(): Promise<
  Awaited<ReturnType<typeof auth.api.getSession>>
> {
  const hdrs = await headers();
  return auth.api.getSession({ headers: hdrs });
}

/**
 * Mengambil konteks autentikasi + otorisasi lengkap (tenant aktif, izin gabungan,
 * dan cakupan kontekstual guru/wali kelas/orang tua/siswa) untuk Server Component & Server Action.
 */
export async function getServerAuthContext(
  requestedSchoolId?: string
): Promise<ServerAuthContext | null> {
  const session = await getServerSession();
  if (!session?.user) return null;

  const memberships = await prisma.membership.findMany({
    where: {
      userId: session.user.id,
      status: "ACTIVE",
    },
    include: {
      role: true,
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

  const activeSchoolId =
    requestedSchoolId ??
    memberships[0].schoolId;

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

  const [staff, student, guardians] = await Promise.all([
    prisma.staff.findFirst({
      where: { userId: session.user.id, schoolId: activeSchoolId },
      select: {
        id: true,
        homeroomClasses: { select: { id: true } },
        teachingAssignments: { select: { id: true } },
      },
    }),
    prisma.student.findFirst({
      where: { userId: session.user.id, schoolId: activeSchoolId },
      select: { id: true },
    }),
    prisma.guardian.findMany({
      where: { userId: session.user.id, schoolId: activeSchoolId },
      select: {
        id: true,
        students: { select: { studentId: true } },
      },
    }),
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
