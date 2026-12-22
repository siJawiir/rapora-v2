import type { Prisma } from "@/generated/prisma/client";
import { resolveEffectiveSchoolRoles } from "@/features/settings/repositories/roles.repository";
import { prisma } from "@/server/db/prisma";

export interface SchoolSettingsData {
  school: Prisma.SchoolGetPayload<Record<string, never>>;
  staffList: { id: string; fullName: string; position: string | null }[];
}

export async function getSchoolSettingsData(
  schoolId: string
): Promise<SchoolSettingsData> {
  const [school, staffList] = await Promise.all([
    prisma.school.findUniqueOrThrow({ where: { id: schoolId } }),
    prisma.staff.findMany({
      where: { schoolId, deletedAt: null, status: "ACTIVE" },
      select: { id: true, fullName: true, position: true },
      orderBy: { fullName: "asc" },
    }),
  ]);
  return { school, staffList };
}

export type AcademicYearWithTerms = Prisma.AcademicYearGetPayload<{
  include: { terms: true };
}>;

export async function getAcademicYearsData(
  schoolId: string
): Promise<AcademicYearWithTerms[]> {
  return prisma.academicYear.findMany({
    where: { schoolId },
    include: {
      terms: {
        orderBy: { type: "asc" },
      },
    },
    orderBy: { startYear: "desc" },
  });
}

export type LearningObjectiveWithRelations = Prisma.LearningObjectiveGetPayload<{
  include: {
    subject: { select: { id: true; code: true; name: true } };
    gradeLevel: { select: { id: true; name: true } };
    _count: { select: { assessmentObjectives: true } };
  };
}>;

export type GradeLevelWithClasses = Prisma.GradeLevelGetPayload<{
  include: {
    classGroups: { select: { id: true; name: true } };
  };
}>;

export type GradeSubjectWithRelations = Prisma.GradeSubjectGetPayload<{
  include: {
    subject: { select: { id: true; code: true; name: true; kind: true } };
    gradingPolicy: { select: { id: true; name: true; scaleType: true; curriculumType: true } };
    gradeLevel: { select: { id: true; name: true; order: true } };
  };
}>;

export interface CurriculumData {
  subjects: Prisma.SubjectGetPayload<Record<string, never>>[];
  gradeLevels: GradeLevelWithClasses[];
  gradingPolicies: Prisma.GradingPolicyGetPayload<Record<string, never>>[];
  gradeSubjects: GradeSubjectWithRelations[];
  objectives: LearningObjectiveWithRelations[];
}

export async function getCurriculumData(
  schoolId: string,
  academicYearId?: string | null
): Promise<CurriculumData> {
  const [subjects, gradeLevels, gradingPolicies, gradeSubjects, objectives] =
    await Promise.all([
      prisma.subject.findMany({
        where: { schoolId, deletedAt: null },
        orderBy: [{ status: "asc" }, { group: "asc" }, { name: "asc" }],
      }),
      prisma.gradeLevel.findMany({
        where: { schoolId },
        include: {
          classGroups: {
            where: academicYearId ? { academicYearId } : undefined,
            select: { id: true, name: true },
            orderBy: { name: "asc" },
          },
        },
        orderBy: { order: "asc" },
      }),
      prisma.gradingPolicy.findMany({
        where: { schoolId },
        orderBy: { name: "asc" },
      }),
      academicYearId
        ? prisma.gradeSubject.findMany({
            where: { schoolId, academicYearId },
            include: {
              subject: { select: { id: true, code: true, name: true, kind: true } },
              gradingPolicy: {
                select: {
                  id: true,
                  name: true,
                  scaleType: true,
                  curriculumType: true,
                },
              },
              gradeLevel: { select: { id: true, name: true, order: true } },
            },
            orderBy: [
              { gradeLevel: { order: "asc" } },
              { reportOrder: "asc" },
              { subject: { name: "asc" } },
            ],
          })
        : Promise.resolve([]),
      prisma.learningObjective.findMany({
        where: { schoolId, isActive: true },
        include: {
          subject: { select: { id: true, code: true, name: true } },
          gradeLevel: { select: { id: true, name: true } },
          _count: { select: { assessmentObjectives: true } },
        },
        orderBy: [
          { gradeLevel: { order: "asc" } },
          { subject: { name: "asc" } },
          { order: "asc" },
        ],
      }),
    ]);

  return { subjects, gradeLevels, gradingPolicies, gradeSubjects, objectives };
}

export type MembershipWithRelations = Prisma.MembershipGetPayload<{
  include: {
    user: { select: { id: true; name: true; email: true; lastLoginAt: true } };
    role: { select: { id: true; key: true; name: true } };
  };
}>;

export type InvitationWithRelations = Prisma.InvitationGetPayload<{
  include: {
    role: { select: { key: true; name: true } };
    staff: { select: { fullName: true } };
    student: { select: { fullName: true } };
    guardian: { select: { fullName: true } };
  };
}>;

export interface UsersAndInvitationsData {
  memberships: MembershipWithRelations[];
  roles: {
    id: string;
    key: string;
    name: string;
    description: string | null;
    isLocked: boolean;
  }[];
  invitations: InvitationWithRelations[];
  unlinkedStaff: {
    id: string;
    fullName: string;
    email: string | null;
    phone: string | null;
  }[];
  unlinkedStudents: { id: string; fullName: string; nisn: string | null }[];
  unlinkedGuardians: { id: string; fullName: string; phone: string | null }[];
}

export async function getUsersAndInvitationsData(
  schoolId: string
): Promise<UsersAndInvitationsData> {
  const [
    memberships,
    roles,
    invitations,
    unlinkedStaff,
    unlinkedStudents,
    unlinkedGuardians,
  ] = await Promise.all([
    prisma.membership.findMany({
      where: { schoolId, status: "ACTIVE" },
      include: {
        user: {
          select: { id: true, name: true, email: true, lastLoginAt: true },
        },
        role: { select: { id: true, key: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    resolveEffectiveSchoolRoles(schoolId),
    prisma.invitation.findMany({
      where: { schoolId },
      include: {
        role: { select: { key: true, name: true } },
        staff: { select: { fullName: true } },
        student: { select: { fullName: true } },
        guardian: { select: { fullName: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.staff.findMany({
      where: { schoolId, userId: null, deletedAt: null },
      select: { id: true, fullName: true, email: true, phone: true },
      orderBy: { fullName: "asc" },
    }),
    prisma.student.findMany({
      where: { schoolId, userId: null, deletedAt: null },
      select: { id: true, fullName: true, nisn: true },
      orderBy: { fullName: "asc" },
      take: 100,
    }),
    prisma.guardian.findMany({
      where: { schoolId, userId: null },
      select: { id: true, fullName: true, phone: true },
      orderBy: { fullName: "asc" },
      take: 100,
    }),
  ]);

  return {
    memberships,
    roles,
    invitations,
    unlinkedStaff,
    unlinkedStudents,
    unlinkedGuardians,
  };
}

export type AuditLogWithActor = Prisma.AuditLogGetPayload<{
  select: {
    id: true;
    createdAt: true;
    action: true;
    entityType: true;
    entityId: true;
    actor: { select: { name: true; email: true } };
  };
}>;

export async function getAuditLogsData(
  schoolId: string
): Promise<AuditLogWithActor[]> {
  return prisma.auditLog.findMany({
    where: { schoolId },
    select: {
      id: true,
      createdAt: true,
      action: true,
      entityType: true,
      entityId: true,
      actor: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}
