import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

type ClassGroupListItem = Prisma.ClassGroupGetPayload<{
  include: {
    gradeLevel: { select: { id: true; name: true; phase: true; order: true } };
    homeroomStaff: { select: { id: true; fullName: true } };
    _count: {
      select: {
        enrollments: true;
        teachingAssignments: true;
      };
    };
  };
}>;

export interface ClassesPageData {
  classGroups: ClassGroupListItem[];
  gradeLevels: Prisma.GradeLevelGetPayload<Record<string, never>>[];
  staffList: { id: string; fullName: string; position: string | null }[];
}

export async function getClassesPageData(
  schoolId: string,
  academicYearId?: string | null
): Promise<ClassesPageData> {
  const [classGroups, gradeLevels, staffList] = await Promise.all([
    prisma.classGroup.findMany({
      where: {
        schoolId,
        ...(academicYearId ? { academicYearId } : {}),
      },
      include: {
        gradeLevel: {
          select: { id: true, name: true, phase: true, order: true },
        },
        homeroomStaff: { select: { id: true, fullName: true } },
        _count: {
          select: {
            enrollments: { where: { status: "ACTIVE" } },
            teachingAssignments: true,
          },
        },
      },
      orderBy: [{ gradeLevel: { order: "asc" } }, { name: "asc" }],
    }),
    prisma.gradeLevel.findMany({
      where: { schoolId },
      orderBy: { order: "asc" },
    }),
    prisma.staff.findMany({
      where: { schoolId, deletedAt: null, status: "ACTIVE" },
      select: { id: true, fullName: true, position: true },
      orderBy: { fullName: "asc" },
    }),
  ]);

  return { classGroups, gradeLevels, staffList };
}

type ClassGroupDetailPayload = Prisma.ClassGroupGetPayload<{
  include: {
    academicYear: { select: { id: true; name: true } };
    gradeLevel: { select: { id: true; name: true; phase: true; order: true } };
    homeroomStaff: { select: { id: true; fullName: true } };
    enrollments: {
      include: {
        student: {
          select: {
            id: true;
            fullName: true;
            nis: true;
            nisn: true;
            gender: true;
          };
        };
      };
    };
    teachingAssignments: {
      include: {
        subject: { select: { id: true; code: true; name: true } };
        staff: { select: { id: true; fullName: true } };
      };
    };
  };
}>;

export interface ClassDetailData {
  classGroup: ClassGroupDetailPayload;
  availableStudents: {
    id: string;
    fullName: string;
    nisn: string | null;
    gender: "L" | "P";
  }[];
  subjects: {
    id: string;
    code: string;
    name: string;
    isHomeroomDefault: boolean;
  }[];
  usesGradeSubjectStructure: boolean;
  gradeLevels: { id: string; name: string; phase: string }[];
  staffList: { id: string; fullName: string }[];
}

export async function getClassDetailData(
  schoolId: string,
  classGroupId: string
): Promise<ClassDetailData | null> {
  const classGroup = await prisma.classGroup.findFirst({
    where: { id: classGroupId, schoolId },
    include: {
      academicYear: { select: { id: true, name: true } },
      gradeLevel: { select: { id: true, name: true, phase: true, order: true } },
      homeroomStaff: { select: { id: true, fullName: true } },
      enrollments: {
        where: { status: "ACTIVE" },
        include: {
          student: {
            select: {
              id: true,
              fullName: true,
              nis: true,
              nisn: true,
              gender: true,
            },
          },
        },
        orderBy: [{ rollNumber: "asc" }, { student: { fullName: "asc" } }],
      },
      teachingAssignments: {
        include: {
          subject: { select: { id: true, code: true, name: true } },
          staff: { select: { id: true, fullName: true } },
        },
        orderBy: { subject: { name: "asc" } },
      },
    },
  });

  if (!classGroup) return null;

  const [availableStudents, gradeSubjects, gradeLevels, staffList] = await Promise.all([
    prisma.student.findMany({
      where: {
        schoolId,
        deletedAt: null,
        status: "ACTIVE",
        enrollments: {
          none: {
            academicYearId: classGroup.academicYearId,
            status: "ACTIVE",
          },
        },
      },
      select: { id: true, fullName: true, nisn: true, gender: true },
      orderBy: { fullName: "asc" },
    }),
    prisma.gradeSubject.findMany({
      where: {
        schoolId,
        academicYearId: classGroup.academicYearId,
        gradeLevelId: classGroup.gradeLevelId,
      },
      include: {
        subject: {
          select: {
            id: true,
            code: true,
            name: true,
            isHomeroomDefault: true,
          },
        },
      },
      orderBy: [{ reportOrder: "asc" }, { subject: { name: "asc" } }],
    }),
    prisma.gradeLevel.findMany({
      where: { schoolId },
      select: { id: true, name: true, phase: true },
      orderBy: { order: "asc" },
    }),
    prisma.staff.findMany({
      where: { schoolId, deletedAt: null, status: "ACTIVE" },
      select: { id: true, fullName: true },
      orderBy: { fullName: "asc" },
    }),
  ]);

  const subjectMap = new Map(
    gradeSubjects.map((gs) => [gs.subject.id, gs.subject])
  );
  for (const ta of classGroup.teachingAssignments) {
    if (!subjectMap.has(ta.subject.id)) {
      subjectMap.set(ta.subject.id, {
        ...ta.subject,
        isHomeroomDefault: false,
      });
    }
  }

  return {
    classGroup,
    availableStudents,
    subjects: Array.from(subjectMap.values()),
    usesGradeSubjectStructure: gradeSubjects.length > 0,
    gradeLevels,
    staffList,
  };
}
