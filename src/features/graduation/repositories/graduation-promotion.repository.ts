import type { PromotionRowItem } from "@/features/graduation/types/graduation.types";
import { prisma } from "@/server/db/prisma";

function parseReasonsJson(raw: unknown): string[] {
  if (typeof raw === "object" && raw !== null && "reasons" in raw) {
    const arr = (raw as { reasons?: unknown }).reasons;
    if (Array.isArray(arr)) {
      return arr.filter((item): item is string => typeof item === "string");
    }
  }
  return [];
}

function parseNeedsDiscussionJson(raw: unknown): boolean {
  if (typeof raw === "object" && raw !== null && "needsDiscussion" in raw) {
    return Boolean((raw as { needsDiscussion?: unknown }).needsDiscussion);
  }
  return false;
}

export async function loadPromotionRowsForClass(args: {
  schoolId: string;
  academicYearId: string;
  classGroupId: string;
}): Promise<PromotionRowItem[]> {
  const [enrollments, decisions] = await Promise.all([
    prisma.enrollment.findMany({
      where: {
        schoolId: args.schoolId,
        academicYearId: args.academicYearId,
        classGroupId: args.classGroupId,
        status: { in: ["ACTIVE", "COMPLETED"] },
      },
      include: {
        student: { select: { id: true, fullName: true, nis: true, nisn: true } },
        reportCards: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: { subjects: { select: { finalScore: true, kkm: true } } },
        },
      },
      orderBy: [{ rollNumber: "asc" }, { student: { fullName: "asc" } }],
    }),
    prisma.promotionDecision.findMany({
      where: {
        schoolId: args.schoolId,
        academicYearId: args.academicYearId,
        enrollment: { classGroupId: args.classGroupId },
      },
      include: { toGradeLevel: { select: { id: true, name: true } } },
    }),
  ]);

  const decisionByStudent = new Map(decisions.map((d) => [d.studentId, d]));

  return enrollments.map((enr) => {
    const dec = decisionByStudent.get(enr.studentId);
    const rc = enr.reportCards.at(0);
    const scores = (rc?.subjects ?? [])
      .map((s) => (s.finalScore !== null ? Number(s.finalScore) : null))
      .filter((v): v is number => v !== null);
    const avgScore =
      scores.length > 0
        ? Math.round((scores.reduce((acc, n) => acc + n, 0) / scores.length) * 10) / 10
        : null;
    const belowKktp = (rc?.subjects ?? []).filter(
      (s) => s.finalScore !== null && s.kkm !== null && Number(s.finalScore) < Number(s.kkm)
    ).length;

    const totalAbsent = rc
      ? (rc.sickDays ?? 0) + (rc.permitDays ?? 0) + (rc.absentDays ?? 0)
      : null;
    const attendancePct =
      totalAbsent !== null ? Math.max(0, Math.round(((100 - totalAbsent) / 100) * 100)) : null;

    return {
      decisionId: dec?.id ?? null,
      studentId: enr.student.id,
      enrollmentId: enr.id,
      fullName: enr.student.fullName,
      nis: enr.student.nis,
      nisn: enr.student.nisn,
      attendancePercent: attendancePct,
      averageScore: avgScore,
      belowKktpCount: belowKktp,
      needsDiscussion: dec ? parseNeedsDiscussionJson(dec.reasons) : false,
      discussionReasons: dec ? parseReasonsJson(dec.reasons) : [],
      proposed: dec?.proposed ?? null,
      decision: dec?.decision ?? null,
      toGradeLevelId: dec?.toGradeLevelId ?? null,
      toGradeLevelName: dec?.toGradeLevel?.name ?? null,
      note: dec?.note ?? null,
      status: dec?.status ?? null,
    };
  });
}
