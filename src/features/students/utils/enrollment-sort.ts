export interface SortableEnrollment {
  status: string;
  joinedAt: Date;
  academicYear: {
    startYear: number;
    status: string;
  };
}

export function sortStudentEnrollments<T extends SortableEnrollment>(
  enrollments: readonly T[]
): T[] {
  return [...enrollments].sort((a, b) => {
    const aStatusRank = a.status === "ACTIVE" ? 0 : 1;
    const bStatusRank = b.status === "ACTIVE" ? 0 : 1;
    if (aStatusRank !== bStatusRank) {
      return aStatusRank - bStatusRank;
    }

    const aYearActive = a.academicYear.status === "ACTIVE" ? 0 : 1;
    const bYearActive = b.academicYear.status === "ACTIVE" ? 0 : 1;
    if (aYearActive !== bYearActive) {
      return aYearActive - bYearActive;
    }

    if (a.academicYear.startYear !== b.academicYear.startYear) {
      return b.academicYear.startYear - a.academicYear.startYear;
    }

    return b.joinedAt.getTime() - a.joinedAt.getTime();
  });
}
