import type {
  ReportCardItem,
  SubjectSubmissionItem,
} from "@/features/report-cards/types/report-card.types";
import { prisma } from "@/server/db/prisma";

export async function fetchClassReportDetails(args: {
  schoolId: string;
  termId: string;
  periodId: string;
  classGroupId: string;
}): Promise<{
  subjectSubmissions: SubjectSubmissionItem[];
  reportCards: ReportCardItem[];
  uncompiledStudentCount: number;
}> {
  const [assignments, enrollments, rawCards] = await Promise.all([
    prisma.teachingAssignment.findMany({
      where: { schoolId: args.schoolId, classGroupId: args.classGroupId },
      include: {
        subject: { select: { id: true, code: true, name: true } },
        staff: { select: { fullName: true } },
        subjectSubmissions: { where: { reportPeriodId: args.periodId }, take: 1 },
        _count: { select: { assessments: { where: { termId: args.termId } } } },
      },
      orderBy: { subject: { name: "asc" } },
    }),
    prisma.enrollment.findMany({
      where: {
        schoolId: args.schoolId,
        classGroupId: args.classGroupId,
        status: "ACTIVE",
      },
      select: { studentId: true, rollNumber: true },
    }),
    prisma.reportCard.findMany({
      where: {
        schoolId: args.schoolId,
        reportPeriodId: args.periodId,
        classGroupId: args.classGroupId,
      },
      include: {
        student: {
          select: { id: true, fullName: true, nis: true, nisn: true, gender: true },
        },
        enrollment: { select: { rollNumber: true } },
        approvedBy: { select: { name: true } },
        cocurricular: { select: { description: true } },
        subjects: {
          include: { subject: { select: { code: true, name: true } } },
          orderBy: { reportOrder: "asc" },
        },
        extracurriculars: {
          include: { extracurricular: { select: { name: true } } },
        },
        _count: { select: { acknowledgements: true } },
      },
      orderBy: [{ enrollment: { rollNumber: "asc" } }, { student: { fullName: "asc" } }],
    }),
  ]);

  const compiledIds = new Set(rawCards.map((c) => c.studentId));
  const uncompiledStudentCount = enrollments.filter(
    (e) => !compiledIds.has(e.studentId)
  ).length;

  const subjectSubmissions: SubjectSubmissionItem[] = assignments.map((ta) => {
    const sub = ta.subjectSubmissions.at(0);
    return {
      teachingAssignmentId: ta.id,
      subjectId: ta.subject.id,
      subjectCode: ta.subject.code,
      subjectName: ta.subject.name,
      staffName: ta.staff.fullName,
      assessmentCount: ta._count.assessments,
      submissionStatus: sub?.status ?? "NOT_STARTED",
      submittedAt: sub?.submittedAt ? sub.submittedAt.toISOString() : null,
      revisionNote: sub?.revisionNote ?? null,
    };
  });

  const reportCards: ReportCardItem[] = rawCards.map((rc) => ({
    id: rc.id,
    studentId: rc.student.id,
    enrollmentId: rc.enrollmentId,
    rollNumber: rc.enrollment.rollNumber,
    fullName: rc.student.fullName,
    nis: rc.student.nis,
    nisn: rc.student.nisn,
    gender: rc.student.gender,
    curriculumType: rc.curriculumType,
    status: rc.status,
    version: rc.version,
    homeroomNote: rc.homeroomNote,
    spiritualPredicate: rc.spiritualPredicate,
    spiritualDescription: rc.spiritualDescription,
    socialPredicate: rc.socialPredicate,
    socialDescription: rc.socialDescription,
    sickDays: rc.sickDays,
    permitDays: rc.permitDays,
    absentDays: rc.absentDays,
    verificationCode: rc.verificationCode,
    approvedByName: rc.approvedBy?.name ?? null,
    publishedAt: rc.publishedAt ? rc.publishedAt.toISOString() : null,
    acknowledgementCount: rc._count.acknowledgements,
    cocurricularDescription: rc.cocurricular?.description ?? null,
    subjects: rc.subjects.map((s) => ({
      id: s.id,
      subjectId: s.subjectId,
      subjectCode: s.subject.code,
      subjectName: s.subject.name,
      reportOrder: s.reportOrder,
      finalScore: s.finalScore !== null ? Number(s.finalScore) : null,
      predicate: s.predicate,
      description: s.description,
      kkm: s.kkm !== null ? Number(s.kkm) : null,
      knowledgeScore: s.knowledgeScore !== null ? Number(s.knowledgeScore) : null,
      knowledgePredicate: s.knowledgePredicate,
      knowledgeDescription: s.knowledgeDescription,
      skillScore: s.skillScore !== null ? Number(s.skillScore) : null,
      skillPredicate: s.skillPredicate,
      skillDescription: s.skillDescription,
      descriptionSource: s.descriptionSource,
    })),
    extracurriculars: rc.extracurriculars.map((ex) => ({
      id: ex.id,
      extracurricularId: ex.extracurricularId,
      name: ex.extracurricular.name,
      predicate: ex.predicate,
      description: ex.description,
    })),
  }));

  return { subjectSubmissions, reportCards, uncompiledStudentCount };
}
