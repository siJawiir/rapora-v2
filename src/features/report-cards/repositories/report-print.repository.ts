import { isEarlyChildhoodScope } from "@/config/education-levels";
import type { Prisma } from "@/generated/prisma/client";
import type {
  PrintableReportCardData,
  PublicVerificationData,
  ReportCardItem,
} from "@/features/report-cards/types/report-card.types";
import { maskStudentNameForPublic } from "@/features/report-cards/utils/report-card-helpers";
import type { ReportCardSubjectPhoto } from "@/lib/subject-photo-helpers";
import { prisma } from "@/server/db/prisma";
import { loadStudentReportPhotosBySubject } from "@/server/services/subject-photo-query.service";

const REPORT_CARD_PRINT_INCLUDE = {
  school: {
    select: {
      name: true, npsn: true, address: true, city: true, level: true,
      isMadrasah: true, governingBody: true, accreditation: true,
      phone: true, email: true, website: true, logoFileId: true,
      principalStaffId: true, foundation: { select: { name: true } },
    },
  },
  reportPeriod: {
    include: { term: { include: { academicYear: { select: { name: true } } } } },
  },
  classGroup: {
    include: {
      gradeLevel: { select: { name: true, phase: true } },
      homeroomStaff: { select: { frontTitle: true, fullName: true, backTitle: true, nip: true } },
    },
  },
  student: {
    select: {
      id: true, fullName: true, nickname: true, birthPlace: true,
      birthDate: true, nis: true, nisn: true, gender: true,
    },
  },
  enrollment: { select: { rollNumber: true } },
  approvedBy: { select: { name: true } },
  cocurricular: { select: { description: true } },
  subjects: { include: { subject: { select: { code: true, name: true } } }, orderBy: { reportOrder: "asc" } },
  extracurriculars: { include: { extracurricular: { select: { name: true } } } },
  _count: { select: { acknowledgements: true } },
} satisfies Prisma.ReportCardInclude;

type RawReportCardRecord = Prisma.ReportCardGetPayload<{
  include: typeof REPORT_CARD_PRINT_INCLUDE;
}>;

function formatStaffTitleName(
  staff: { frontTitle: string | null; fullName: string; backTitle: string | null } | null | undefined
): string | null {
  if (!staff) return null;
  const parts = [staff.frontTitle?.trim(), staff.fullName.trim(), staff.backTitle?.trim()].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : null;
}

function mapReportCardDetails(
  rc: RawReportCardRecord,
  photosBySubjectId?: ReadonlyMap<string, ReportCardSubjectPhoto[]>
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
      photos: photosBySubjectId?.get(s.subjectId),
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

export async function getPrintableReportCard(args: {
  schoolId: string;
  reportCardId: string;
}): Promise<PrintableReportCardData | null> {
  const rc = await prisma.reportCard.findFirst({
    where: { id: args.reportCardId, schoolId: args.schoolId },
    include: REPORT_CARD_PRINT_INCLUDE,
  });
  if (!rc) return null;

  const isPaud = isEarlyChildhoodScope(
    rc.school.level,
    rc.classGroup.gradeLevel.phase
  );

  const [principal, health, photosBySubjectId] = await Promise.all([
    rc.school.principalStaffId
      ? prisma.staff.findFirst({
          where: { id: rc.school.principalStaffId, schoolId: args.schoolId },
          select: { frontTitle: true, fullName: true, backTitle: true, nip: true },
        })
      : Promise.resolve(null),
    prisma.healthRecord.findFirst({
      where: {
        schoolId: args.schoolId,
        studentId: rc.student.id,
        termId: rc.reportPeriod.termId,
      },
      orderBy: { measuredAt: "desc" },
      select: { heightCm: true, weightKg: true },
    }),
    isPaud
      ? loadStudentReportPhotosBySubject({
          schoolId: args.schoolId,
          studentId: rc.student.id,
          termId: rc.reportPeriod.termId,
          classGroupId: rc.classGroup.id,
        })
      : Promise.resolve(undefined),
  ]);

  return {
    reportCard: mapReportCardDetails(rc, photosBySubjectId),
    period: {
      id: rc.reportPeriod.id,
      termId: rc.reportPeriod.termId,
      type: rc.reportPeriod.type,
      name: rc.reportPeriod.name,
      inputStart: rc.reportPeriod.inputStart.toISOString().slice(0, 10),
      inputEnd: rc.reportPeriod.inputEnd.toISOString().slice(0, 10),
      issueDate: rc.reportPeriod.issueDate.toISOString().slice(0, 10),
      issuePlace: rc.reportPeriod.issuePlace,
      status: rc.reportPeriod.status,
    },
    academicYearName: rc.reportPeriod.term.academicYear.name,
    termName: rc.reportPeriod.term.name,
    termType: rc.reportPeriod.term.type,
    studentMeta: {
      nickname: rc.student.nickname,
      birthPlace: rc.student.birthPlace,
      birthDate: rc.student.birthDate.toISOString().slice(0, 10),
      heightCm: health?.heightCm !== null && health?.heightCm !== undefined ? Number(health.heightCm) : null,
      weightKg: health?.weightKg !== null && health?.weightKg !== undefined ? Number(health.weightKg) : null,
    },
    classGroup: {
      id: rc.classGroup.id,
      name: rc.classGroup.name,
      gradeLevelName: rc.classGroup.gradeLevel.name,
      phase: rc.classGroup.gradeLevel.phase,
      homeroomStaffName: formatStaffTitleName(rc.classGroup.homeroomStaff),
      homeroomStaffNip: rc.classGroup.homeroomStaff?.nip ?? null,
    },
    school: {
      name: rc.school.name,
      npsn: rc.school.npsn,
      address: rc.school.address,
      city: rc.school.city,
      level: rc.school.level,
      isMadrasah: rc.school.isMadrasah,
      governingBody: rc.school.governingBody,
      foundationName: rc.school.foundation?.name ?? null,
      phone: rc.school.phone,
      email: rc.school.email,
      website: rc.school.website,
      accreditation: rc.school.accreditation,
      logoUrl: rc.school.logoFileId ? `/api/files/${rc.school.logoFileId}` : null,
      principalName: formatStaffTitleName(principal),
      principalNip: principal?.nip ?? null,
    },
  };
}

export async function getPublicReportVerification(
  code: string
): Promise<PublicVerificationData> {
  const normalized = code.trim();
  if (!normalized) {
    return { valid: false, verificationCode: code };
  }

  const rc = await prisma.reportCard.findUnique({
    where: { verificationCode: normalized },
    include: {
      school: { select: { name: true } },
      student: { select: { fullName: true } },
      classGroup: { select: { name: true } },
      reportPeriod: {
        include: {
          term: { include: { academicYear: { select: { name: true } } } },
        },
      },
    },
  });

  if (rc?.status !== "PUBLISHED") {
    return { valid: false, verificationCode: normalized };
  }

  return {
    valid: true,
    verificationCode: normalized,
    schoolName: rc.school.name,
    academicYearName: rc.reportPeriod.term.academicYear.name,
    termName: rc.reportPeriod.term.name,
    periodName: rc.reportPeriod.name,
    className: rc.classGroup.name,
    maskedStudentName: maskStudentNameForPublic(rc.student.fullName),
    version: rc.version,
    publishedAt: rc.publishedAt ? rc.publishedAt.toISOString() : null,
  };
}
