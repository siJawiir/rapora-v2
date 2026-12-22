import { unstable_cache } from "next/cache";
import type { EducationLevel } from "@/generated/prisma/client";
import {
  fetchDashboardTasksAndAnnouncements,
  type DashboardActionTask,
  type DashboardAnnouncementSummary,
  type DashboardTaskContext,
} from "@/features/dashboard/repositories/dashboard-tasks.repository";
import { cacheTags } from "@/server/cache/tags";
import { prisma } from "@/server/db/prisma";
import type { ReadinessStep } from "@/types/school.types";

export type {
  DashboardActionTask,
  DashboardAnnouncementSummary,
  DashboardTaskContext,
  ReadinessStep,
};

export interface DashboardAuditItem {
  id: string;
  action: string;
  entityType: string;
  createdAt: Date;
  actor: { name: string } | null;
}

export interface StaffDashboardData {
  school: {
    id: string;
    name: string;
    level: EducationLevel;
    isMadrasah: boolean;
    npsn: string | null;
    address: string | null;
    city: string | null;
    principalStaffId: string | null;
  } | null;
  stats: {
    studentsCount: number;
    staffCount: number;
    classGroupsCount: number;
    subjectsCount: number;
    objectivesCount: number;
    teachingAssignmentsCount: number;
    pendingInvitationsCount: number;
  };
  checklist: ReadinessStep[];
  completedSteps: number;
  totalSteps: number;
  recentAudits: DashboardAuditItem[];
  tasks: DashboardActionTask[];
  recentAnnouncements: DashboardAnnouncementSummary[];
}

interface CachedDashboardSummary {
  school: StaffDashboardData["school"];
  stats: StaffDashboardData["stats"];
  gradeLevelsCount: number;
  gradingPoliciesCount: number;
  enrollmentsCount: number;
}

async function fetchDashboardSummaryCached(
  schoolId: string,
  activeAcademicYearId?: string | null
): Promise<CachedDashboardSummary> {
  const yearKey = activeAcademicYearId ?? "all";
  return unstable_cache(
    async (): Promise<CachedDashboardSummary> => {
      const yearFilter = activeAcademicYearId
        ? { academicYearId: activeAcademicYearId }
        : {};

      // Two calm batches keep concurrent connections safely below the pg.Pool cap.
      const [
        school,
        studentsCount,
        staffCount,
        classGroupsCount,
        subjectsCount,
        gradeLevelsCount,
      ] = await Promise.all([
        prisma.school.findUnique({
          where: { id: schoolId },
          select: {
            id: true,
            name: true,
            level: true,
            isMadrasah: true,
            npsn: true,
            address: true,
            city: true,
            principalStaffId: true,
          },
        }),
        prisma.student.count({
          where: { schoolId, deletedAt: null, status: "ACTIVE" },
        }),
        prisma.staff.count({
          where: { schoolId, deletedAt: null, status: "ACTIVE" },
        }),
        prisma.classGroup.count({ where: { schoolId, ...yearFilter } }),
        prisma.subject.count({
          where: { schoolId, deletedAt: null, status: "ACTIVE" },
        }),
        prisma.gradeLevel.count({ where: { schoolId } }),
      ]);

      const [
        objectivesCount,
        gradingPoliciesCount,
        enrollmentsCount,
        teachingAssignmentsCount,
        pendingInvitationsCount,
      ] = await Promise.all([
        prisma.learningObjective.count({ where: { schoolId, isActive: true } }),
        prisma.gradingPolicy.count({ where: { schoolId } }),
        prisma.enrollment.count({
          where: { schoolId, status: "ACTIVE", ...yearFilter },
        }),
        prisma.teachingAssignment.count({ where: { schoolId, ...yearFilter } }),
        prisma.invitation.count({
          where: { schoolId, acceptedAt: null, expiresAt: { gt: new Date() } },
        }),
      ]);

      return {
        school,
        stats: {
          studentsCount,
          staffCount,
          classGroupsCount,
          subjectsCount,
          objectivesCount,
          teachingAssignmentsCount,
          pendingInvitationsCount,
        },
        gradeLevelsCount,
        gradingPoliciesCount,
        enrollmentsCount,
      };
    },
    ["staff-dashboard-summary", schoolId, yearKey],
    { tags: [cacheTags.dashboard(schoolId, activeAcademicYearId)], revalidate: 45 }
  )();
}

export async function getStaffDashboardData(
  schoolId: string,
  activeAcademicYearId?: string | null,
  taskCtx?: DashboardTaskContext
): Promise<StaffDashboardData> {
  const [summary, recentAudits, taskSummary] = await Promise.all([
    fetchDashboardSummaryCached(schoolId, activeAcademicYearId),
    prisma.auditLog.findMany({
      where: { schoolId },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        action: true,
        entityType: true,
        createdAt: true,
        actor: { select: { name: true } },
      },
    }),
    fetchDashboardTasksAndAnnouncements(schoolId, activeAcademicYearId, taskCtx),
  ]);

  const { school, stats, gradeLevelsCount, gradingPoliciesCount, enrollmentsCount } =
    summary;

  const checklist: ReadinessStep[] = [
    {
      key: "profile",
      label: "Profil sekolah, jenjang & alamat lengkap",
      done: Boolean(school?.name && school.address),
      href: "/app/settings/school",
      detail: school ? `${school.name} (${school.level})` : "Belum diisi",
    },
    {
      key: "curriculum",
      label: "Tingkat kelas, Master Mapel & Kebijakan Nilai",
      done: gradeLevelsCount > 0 && stats.subjectsCount > 0 && gradingPoliciesCount > 0,
      href: "/app/settings/curriculum",
      detail: `${gradeLevelsCount} tingkat · ${stats.subjectsCount} mapel · ${stats.objectivesCount} TP/KD`,
    },
    {
      key: "staff",
      label: "Data Guru & Staf sekolah",
      done: stats.staffCount > 0,
      href: "/app/staff",
      detail: `${stats.staffCount} guru/staf aktif`,
    },
    {
      key: "students",
      label: "Data Siswa & Wali Murid",
      done: stats.studentsCount > 0,
      href: "/app/students",
      detail: `${stats.studentsCount} siswa aktif`,
    },
    {
      key: "classes",
      label: "Rombel & Penempatan Siswa",
      done: stats.classGroupsCount > 0 && enrollmentsCount > 0,
      href: "/app/classes",
      detail: `${stats.classGroupsCount} rombel · ${enrollmentsCount} penempatan`,
    },
    {
      key: "assignments",
      label: "Penugasan Guru Mengajar per Rombel",
      done: stats.teachingAssignmentsCount > 0,
      href: "/app/classes",
      detail: `${stats.teachingAssignmentsCount} penugasan mengajar`,
    },
  ];

  return {
    school,
    stats,
    checklist,
    completedSteps: checklist.filter((s) => s.done).length,
    totalSteps: checklist.length,
    recentAudits,
    tasks: taskSummary.tasks,
    recentAnnouncements: taskSummary.recentAnnouncements,
  };
}
