import type {
  ReportCardItem,
  SubjectSubmissionItem,
} from "@/features/report-cards/types/report-card.types";
import { prisma } from "@/server/db/prisma";

interface RawAssignmentRow {
  id: string;
  subject: { id: string; code: string; name: string };
  staff: { fullName: string };
  subjectSubmissions: {
    status: SubjectSubmissionItem["submissionStatus"];
    submittedAt: Date | null;
    revisionNote: string | null;
  }[];
  _count: { assessments: number };
}

interface RawReportCardRow {
  id: string;
  studentId: string;
  enrollmentId: string;
  curriculumType: ReportCardItem["curriculumType"];
  status: ReportCardItem["status"];
  version: number;
  homeroomNote: string | null;
  spiritualPredicate: string | null;
  spiritualDescription: string | null;
  socialPredicate: string | null;
  socialDescription: string | null;
  sickDays: number | null;
  permitDays: number | null;
  absentDays: number | null;
  verificationCode: string | null;
  publishedAt: Date | null;
  student: {
    id: string;
    fullName: string;
    nis: string | null;
    nisn: string | null;
    gender: ReportCardItem["gender"];
  };
  enrollment: { rollNumber: number | null };
  approvedBy: { name: string } | null;
  cocurricular: { description: string | null } | null;
  subjects: {
    id: string;
    subjectId: string;
    reportOrder: number;
    finalScore: unknown;
    predicate: string | null;
    description: string | null;
    kkm: unknown;
    knowledgeScore: unknown;
    knowledgePredicate: string | null;
    knowledgeDescription: string | null;
    skillScore: unknown;
    skillPredicate: string | null;
    skillDescription: string | null;
    descriptionSource: ReportCardItem["subjects"][number]["descriptionSource"];
    subject: { code: string; name: string };
  }[];
  extracurriculars: {
    id: string;
    extracurricularId: string;
    predicate: string;
    description: string | null;
    extracurricular: { name: string };
  }[];
  _count: { acknowledgements: number };
}

function mapSubjectSubmission(ta: RawAssignmentRow): SubjectSubmissionItem {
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
}

function mapReportCardItem(
  rc: RawReportCardRow,
  health?: { heightCm: number | null; weightKg: number | null }
): ReportCardItem {
  return {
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
    heightCm: health?.heightCm ?? null,
    weightKg: health?.weightKg ?? null,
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
  };
}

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
  const [assignments, enrollments, rawCards, healthRecords] = await Promise.all([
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
      where: { schoolId: args.schoolId, classGroupId: args.classGroupId, status: "ACTIVE" },
      select: { studentId: true, rollNumber: true },
    }),
    prisma.reportCard.findMany({
      where: { schoolId: args.schoolId, reportPeriodId: args.periodId, classGroupId: args.classGroupId },
      select: {
        id: true, studentId: true, enrollmentId: true, curriculumType: true,
        status: true, version: true, homeroomNote: true,
        spiritualPredicate: true, spiritualDescription: true,
        socialPredicate: true, socialDescription: true,
        sickDays: true, permitDays: true, absentDays: true,
        verificationCode: true, publishedAt: true,
        student: { select: { id: true, fullName: true, nis: true, nisn: true, gender: true } },
        enrollment: { select: { rollNumber: true } },
        approvedBy: { select: { name: true } },
        cocurricular: { select: { description: true } },
        subjects: {
          select: {
            id: true, subjectId: true, reportOrder: true, finalScore: true,
            predicate: true, description: true, kkm: true,
            knowledgeScore: true, knowledgePredicate: true, knowledgeDescription: true,
            skillScore: true, skillPredicate: true, skillDescription: true,
            descriptionSource: true,
            subject: { select: { code: true, name: true } },
          },
          orderBy: { reportOrder: "asc" },
        },
        extracurriculars: {
          select: {
            id: true, extracurricularId: true, predicate: true, description: true,
            extracurricular: { select: { name: true } },
          },
        },
        _count: { select: { acknowledgements: true } },
      },
      orderBy: [{ enrollment: { rollNumber: "asc" } }, { student: { fullName: "asc" } }],
    }),
    prisma.healthRecord.findMany({
      where: { schoolId: args.schoolId, termId: args.termId },
      orderBy: [{ measuredAt: "desc" }, { updatedAt: "desc" }],
      select: { studentId: true, heightCm: true, weightKg: true },
    }),
  ]);

  const healthByStudent = new Map<string, { heightCm: number | null; weightKg: number | null }>();
  for (const hr of healthRecords) {
    if (!healthByStudent.has(hr.studentId)) {
      healthByStudent.set(hr.studentId, {
        heightCm: hr.heightCm !== null ? Number(hr.heightCm) : null,
        weightKg: hr.weightKg !== null ? Number(hr.weightKg) : null,
      });
    }
  }

  const compiledIds = new Set(rawCards.map((c) => c.studentId));
  const uncompiledStudentCount = enrollments.filter((e) => !compiledIds.has(e.studentId)).length;

  return {
    subjectSubmissions: assignments.map(mapSubjectSubmission),
    reportCards: rawCards.map((rc) => mapReportCardItem(rc, healthByStudent.get(rc.studentId))),
    uncompiledStudentCount,
  };
}
