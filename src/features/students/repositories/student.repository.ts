import type { StudentTableRow } from "@/features/students/schemas/student.schemas";
import { sortStudentEnrollments } from "@/features/students/utils/enrollment-sort";
import type { Prisma } from "@/generated/prisma/client";
import { resolveNikPreview } from "@/lib/nik-mask";
import { decryptSensitive } from "@/server/crypto/encryption";
import { prisma } from "@/server/db/prisma";

function safeMaskNik(
  nikMasked: string | null,
  encrypted: string | null
): string {
  return resolveNikPreview(nikMasked, encrypted, decryptSensitive) ?? "-";
}

type StudentListPayload = Prisma.StudentGetPayload<{
  include: {
    enrollments: {
      include: { classGroup: { select: { id: true; name: true } } };
    };
    guardians: {
      include: {
        guardian: { select: { id: true; fullName: true; phone: true } };
      };
    };
  };
}>;

async function fetchStudentListRows(args: {
  where: Prisma.StudentWhereInput;
  activeAcademicYearId?: string | null;
  skip?: number;
  take?: number;
}): Promise<StudentListPayload[]> {
  return prisma.student.findMany({
    where: args.where,
    include: {
      enrollments: {
        where: {
          ...(args.activeAcademicYearId
            ? { academicYearId: args.activeAcademicYearId }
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
        take: 1,
      },
    },
    orderBy: [{ status: "asc" }, { fullName: "asc" }],
    skip: args.skip,
    take: args.take,
  });
}

function mapStudentRow(s: StudentListPayload): StudentTableRow {
  const primaryGuardian = s.guardians.at(0);
  return {
    id: s.id,
    fullName: s.fullName,
    nickname: s.nickname,
    nis: s.nis,
    nisn: s.nisn,
    maskedNik: safeMaskNik(s.nikMasked, s.nikEncrypted),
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
}

export async function getStudentsList(
  schoolId: string,
  activeAcademicYearId?: string | null
): Promise<StudentTableRow[]> {
  const rows = await fetchStudentListRows({
    where: { schoolId, deletedAt: null },
    activeAcademicYearId,
  });

  return rows.map(mapStudentRow);
}

export type StudentStatusFilter =
  | "ALL"
  | "ACTIVE"
  | "GRADUATED"
  | "TRANSFERRED_OUT";

export interface StudentStatusCounts {
  ALL: number;
  ACTIVE: number;
  GRADUATED: number;
  TRANSFERRED_OUT: number;
}

export interface PaginatedStudentsResult {
  rows: StudentTableRow[];
  totalItems: number;
  totalPages: number;
  page: number;
  pageSize: number;
  statusCounts: StudentStatusCounts;
}

export async function getStudentsPaginated(args: {
  schoolId: string;
  activeAcademicYearId?: string | null;
  search?: string;
  status?: StudentStatusFilter;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedStudentsResult> {
  const pageSize = Math.min(100, Math.max(5, args.pageSize ?? 15));
  const rawPage = Math.max(1, args.page ?? 1);
  const q = (args.search ?? "").trim();
  const status = args.status ?? "ALL";

  const baseWhere: Prisma.StudentWhereInput = {
    schoolId: args.schoolId,
    deletedAt: null,
  };

  if (q.length > 0) {
    baseWhere.OR = [
      { fullName: { contains: q, mode: "insensitive" } },
      { nis: { contains: q, mode: "insensitive" } },
      { nisn: { contains: q, mode: "insensitive" } },
      {
        guardians: {
          some: {
            guardian: { fullName: { contains: q, mode: "insensitive" } },
          },
        },
      },
    ];
  }

  const where: Prisma.StudentWhereInput =
    status === "ALL" ? baseWhere : { ...baseWhere, status };

  const [totalItems, statusGroups] = await Promise.all([
    prisma.student.count({ where }),
    prisma.student.groupBy({
      by: ["status"],
      where: { schoolId: args.schoolId, deletedAt: null },
      _count: { _all: true },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(rawPage, totalPages);

  const rows = await fetchStudentListRows({
    where,
    activeAcademicYearId: args.activeAcademicYearId,
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  const statusCounts: StudentStatusCounts = {
    ALL: 0,
    ACTIVE: 0,
    GRADUATED: 0,
    TRANSFERRED_OUT: 0,
  };
  for (const grp of statusGroups) {
    statusCounts.ALL += grp._count._all;
    if (grp.status === "ACTIVE") statusCounts.ACTIVE = grp._count._all;
    if (grp.status === "GRADUATED") statusCounts.GRADUATED = grp._count._all;
    if (grp.status === "TRANSFERRED_OUT") {
      statusCounts.TRANSFERRED_OUT = grp._count._all;
    }
  }

  return {
    rows: rows.map(mapStudentRow),
    totalItems,
    totalPages,
    page,
    pageSize,
    statusCounts,
  };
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

export type StudentDetailResult =
  | (StudentDetailPayload & { maskedNik: string })
  | null;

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
    maskedNik: safeMaskNik(student.nikMasked, student.nikEncrypted),
  };
}
