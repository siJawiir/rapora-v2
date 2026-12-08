import type { PortalReportCardItem } from "@/features/portal/types/portal.types";
import { prisma } from "@/server/db/prisma";

export async function getPortalReportCardsData(args: {
  schoolId: string;
  studentId: string;
  guardianId?: string | null;
}): Promise<PortalReportCardItem[]> {
  const cards = await prisma.reportCard.findMany({
    where: {
      schoolId: args.schoolId,
      studentId: args.studentId,
      status: "PUBLISHED",
    },
    include: {
      reportPeriod: {
        include: {
          term: { include: { academicYear: { select: { name: true } } } },
        },
      },
      cocurricular: { select: { description: true } },
      subjects: {
        include: { subject: { select: { name: true } } },
        orderBy: { reportOrder: "asc" },
      },
      extracurriculars: {
        include: { extracurricular: { select: { name: true } } },
      },
      acknowledgements: args.guardianId
        ? { where: { guardianId: args.guardianId }, take: 1 }
        : false,
    },
    orderBy: { publishedAt: "desc" },
  });

  return cards.map((rc) => {
    const ack = Array.isArray(rc.acknowledgements)
      ? rc.acknowledgements.at(0)
      : undefined;
    return {
      id: rc.id,
      periodName: rc.reportPeriod.name,
      periodType: rc.reportPeriod.type,
      academicYearName: rc.reportPeriod.term.academicYear.name,
      termName: rc.reportPeriod.term.name,
      version: rc.version,
      publishedAt: rc.publishedAt ? rc.publishedAt.toISOString() : null,
      verificationCode: rc.verificationCode,
      homeroomNote: rc.homeroomNote,
      sickDays: rc.sickDays,
      permitDays: rc.permitDays,
      absentDays: rc.absentDays,
      cocurricularDescription: rc.cocurricular?.description ?? null,
      isAcknowledgedByMe: Boolean(ack),
      myComment: ack?.comment ?? null,
      subjects: rc.subjects.map((s) => ({
        id: s.id,
        subjectName: s.subject.name,
        finalScore: s.finalScore !== null ? Number(s.finalScore) : null,
        predicate: s.predicate,
        description: s.description,
        knowledgeScore:
          s.knowledgeScore !== null ? Number(s.knowledgeScore) : null,
        skillScore: s.skillScore !== null ? Number(s.skillScore) : null,
      })),
      extracurriculars: rc.extracurriculars.map((ex) => ({
        id: ex.id,
        name: ex.extracurricular.name,
        predicate: ex.predicate,
      })),
    };
  });
}
