import { isEarlyChildhoodScope } from "@/config/education-levels";
import type { PortalReportCardItem } from "@/features/portal/types/portal.types";
import {
  buildSubjectPhotoUrl,
  MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT,
  type ReportCardSubjectPhoto,
} from "@/lib/subject-photo-helpers";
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
      school: { select: { level: true } },
      classGroup: {
        select: {
          id: true,
          gradeLevel: { select: { phase: true } },
        },
      },
      reportPeriod: {
        include: {
          term: { include: { academicYear: { select: { name: true } } } },
        },
      },
      cocurricular: { select: { description: true } },
      subjects: {
        include: { subject: { select: { id: true, name: true } } },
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

  const paudTermIds = Array.from(
    new Set(
      cards
        .filter((rc) =>
          isEarlyChildhoodScope(rc.school.level, rc.classGroup.gradeLevel.phase)
        )
        .map((rc) => rc.reportPeriod.termId)
    )
  );

  const rawPhotos =
    paudTermIds.length > 0
      ? await prisma.subjectDocumentationPhoto.findMany({
          where: {
            schoolId: args.schoolId,
            studentId: args.studentId,
            termId: { in: paudTermIds },
            showInReport: true,
          },
          include: {
            teachingAssignment: {
              select: { classGroupId: true, subjectId: true },
            },
          },
          orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        })
      : [];

  const photosMap = new Map<string, ReportCardSubjectPhoto[]>();
  for (const photo of rawPhotos) {
    const mapKey = `${photo.termId}:${photo.teachingAssignment.classGroupId}:${photo.teachingAssignment.subjectId}`;
    const list = photosMap.get(mapKey) ?? [];
    if (list.length >= MAX_REPORT_PHOTOS_PER_STUDENT_SUBJECT) continue;
    list.push({
      id: photo.id,
      url: buildSubjectPhotoUrl(photo.fileId),
      caption: photo.caption,
    });
    photosMap.set(mapKey, list);
  }

  return cards.map((rc) => {
    const ack = Array.isArray(rc.acknowledgements)
      ? rc.acknowledgements.at(0)
      : undefined;
    const isPaud = isEarlyChildhoodScope(
      rc.school.level,
      rc.classGroup.gradeLevel.phase
    );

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
      subjects: rc.subjects.map((s) => {
        const photoKey = `${rc.reportPeriod.termId}:${rc.classGroup.id}:${s.subject.id}`;
        return {
          id: s.id,
          subjectName: s.subject.name,
          finalScore: s.finalScore !== null ? Number(s.finalScore) : null,
          predicate: s.predicate,
          description: s.description,
          knowledgeScore:
            s.knowledgeScore !== null ? Number(s.knowledgeScore) : null,
          skillScore: s.skillScore !== null ? Number(s.skillScore) : null,
          photos: isPaud ? photosMap.get(photoKey) : undefined,
        };
      }),
      extracurriculars: rc.extracurriculars.map((ex) => ({
        id: ex.id,
        name: ex.extracurricular.name,
        predicate: ex.predicate,
      })),
    };
  });
}
