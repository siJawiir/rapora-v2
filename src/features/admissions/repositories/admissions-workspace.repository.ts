import {
  parseAchievementScore,
  parseGuardianJson,
  parseRequiredDocs,
  safeMaskNik,
} from "@/features/admissions/repositories/admissions-public.repository";
import type {
  AdmissionPeriodItem,
  AdmissionSelectOption,
  AdmissionsWorkspaceData,
  ApplicantDocumentItem,
  ApplicantRowItem,
  RequiredDocRule,
} from "@/features/admissions/types/admission.types";
import { evaluateAgeEligibility } from "@/features/admissions/utils/admission-helpers";
import type { EducationLevel } from "@/generated/prisma/client";
import { prisma } from "@/server/db/prisma";

interface TrackStatusCounts {
  filled: number;
  verified: number;
  accepted: number;
}

function buildTrackCountsMap(
  groups: readonly { trackId: string; status: string; _count: { _all: number } }[]
): Map<string, TrackStatusCounts> {
  const map = new Map<string, TrackStatusCounts>();
  for (const grp of groups) {
    const count = grp._count._all;
    const cur = map.get(grp.trackId) ?? { filled: 0, verified: 0, accepted: 0 };
    if (grp.status !== "DRAFT" && grp.status !== "WITHDRAWN") cur.filled += count;
    if (grp.status === "VERIFIED") cur.verified += count;
    if (grp.status === "ACCEPTED" || grp.status === "RE_REGISTERED" || grp.status === "ENROLLED") {
      cur.accepted += count;
    }
    map.set(grp.trackId, cur);
  }
  return map;
}

async function fetchApplicantsForPeriod(args: {
  schoolId: string;
  schoolLevel: EducationLevel;
  periodId: string;
  referenceYear: number;
  requiredDocs: RequiredDocRule[];
}): Promise<ApplicantRowItem[]> {
  const docLabelMap = new Map(args.requiredDocs.map((d) => [d.type, d.label]));

  const rawApps = await prisma.admissionApplication.findMany({
    where: { schoolId: args.schoolId, periodId: args.periodId },
    orderBy: [{ rank: "asc" }, { createdAt: "desc" }],
    include: {
      track: { select: { type: true, name: true } },
      convertedStudent: { select: { id: true } },
      documents: { orderBy: { createdAt: "asc" } },
      statusLogs: {
        orderBy: { createdAt: "desc" },
        include: { actor: { select: { name: true } } },
      },
    },
  });

  const allFileIds = rawApps.flatMap((a) => a.documents.map((d) => d.fileId));
  const fileRecords =
    allFileIds.length > 0
      ? await prisma.fileObject.findMany({
          where: { id: { in: allFileIds }, schoolId: args.schoolId },
          select: { id: true, filename: true, mime: true, size: true },
        })
      : [];
  const fileMap = new Map(fileRecords.map((f) => [f.id, f]));

  return rawApps.map((app) => {
    const ageEval = evaluateAgeEligibility(args.schoolLevel, app.birthDate, args.referenceYear);
    const docs: ApplicantDocumentItem[] = app.documents.map((doc) => {
      const fileMeta = fileMap.get(doc.fileId);
      return {
        id: doc.id,
        type: doc.type,
        label: docLabelMap.get(doc.type) ?? doc.type,
        fileId: doc.fileId,
        filename: fileMeta?.filename ?? "dokumen",
        mime: fileMeta?.mime ?? "application/octet-stream",
        size: fileMeta?.size ?? 0,
        status: doc.status,
        note: doc.note,
      };
    });

    return {
      id: app.id,
      registrationNumber: app.registrationNumber,
      periodId: app.periodId,
      trackId: app.trackId,
      trackType: app.track.type,
      trackName: app.track.name,
      fullName: app.fullName,
      maskedNik: app.nikMasked ?? safeMaskNik(app.nikEncrypted),
      nisn: app.nisn,
      gender: app.gender,
      birthPlace: app.birthPlace,
      birthDate: app.birthDate.toISOString().slice(0, 10),
      ageLabel: ageEval.message.replace(/^Usia per 1 Juli \d+: /, "").split(" (")[0] ?? "—",
      ageEligible: ageEval.eligible,
      ageMessage: ageEval.message,
      previousSchool: app.previousSchool,
      address: app.address,
      distanceMeters: app.distanceMeters,
      guardian: parseGuardianJson(app.guardianData),
      achievementScore: parseAchievementScore(app.studentData),
      score: app.score !== null ? Number(app.score) : null,
      rank: app.rank,
      status: app.status,
      submittedAt: app.submittedAt ? app.submittedAt.toISOString().slice(0, 10) : null,
      decisionNote: app.decisionNote,
      convertedStudentId: app.convertedStudent?.id ?? null,
      documents: docs,
      statusLogs: app.statusLogs.map((l) => ({
        id: l.id,
        fromStatus: l.fromStatus,
        toStatus: l.toStatus,
        note: l.note,
        actorName: l.actor?.name ?? null,
        createdAt: l.createdAt.toISOString(),
      })),
    };
  });
}

export async function getAdmissionsWorkspaceData(
  schoolId: string,
  requestedPeriodId?: string
): Promise<AdmissionsWorkspaceData> {
  const [school, academicYears, gradeLevels, classGroups, rawPeriods, trackGroups] =
    await Promise.all([
      prisma.school.findUniqueOrThrow({
        where: { id: schoolId },
        select: { id: true, slug: true, name: true, level: true, city: true, latitude: true, longitude: true },
      }),
      prisma.academicYear.findMany({
        where: { schoolId },
        orderBy: { startYear: "desc" },
        select: { id: true, name: true, status: true },
      }),
      prisma.gradeLevel.findMany({
        where: { schoolId },
        orderBy: { order: "asc" },
        select: { id: true, name: true, phase: true },
      }),
      prisma.classGroup.findMany({
        where: { schoolId, academicYear: { status: "ACTIVE" } },
        include: { gradeLevel: { select: { name: true } } },
        orderBy: { name: "asc" },
      }),
      prisma.admissionPeriod.findMany({
        where: { schoolId },
        orderBy: { createdAt: "desc" },
        include: {
          academicYear: { select: { name: true, startYear: true } },
          gradeLevel: { select: { name: true } },
          tracks: { orderBy: { createdAt: "asc" } },
        },
      }),
      prisma.admissionApplication.groupBy({
        by: ["trackId", "status"],
        where: { schoolId },
        _count: { _all: true },
      }),
    ]);

  const trackCountsMap = buildTrackCountsMap(trackGroups);
  const periods: AdmissionPeriodItem[] = rawPeriods.map((p) => {
    const tracks = p.tracks.map((t) => {
      const c = trackCountsMap.get(t.id) ?? { filled: 0, verified: 0, accepted: 0 };
      return {
        id: t.id,
        type: t.type,
        name: t.name,
        quotaPercent: t.quotaPercent !== null ? Number(t.quotaPercent) : 0,
        quotaCount: t.quotaCount ?? 0,
        filledCount: c.filled,
        verifiedCount: c.verified,
        acceptedCount: c.accepted,
      };
    });

    return {
      id: p.id,
      academicYearId: p.academicYearId,
      academicYearName: p.academicYear.name,
      gradeLevelId: p.gradeLevelId,
      gradeLevelName: p.gradeLevel.name,
      name: p.name,
      slug: p.slug,
      capacity: p.capacity,
      openAt: p.openAt.toISOString().slice(0, 10),
      closeAt: p.closeAt.toISOString().slice(0, 10),
      status: p.status,
      requiredDocuments: parseRequiredDocs(p.requiredDocuments),
      totalApplications: tracks.reduce((sum, t) => sum + t.filledCount, 0),
      verifiedApplications: tracks.reduce((sum, t) => sum + t.verifiedCount, 0),
      acceptedApplications: tracks.reduce((sum, t) => sum + t.acceptedCount, 0),
      tracks,
    };
  });

  const selectedPeriod =
    periods.find((p) => p.id === requestedPeriodId) ?? periods.at(0) ?? null;
  const selectedRawPeriod = selectedPeriod
    ? rawPeriods.find((p) => p.id === selectedPeriod.id)
    : undefined;

  const applicants = selectedPeriod
    ? await fetchApplicantsForPeriod({
        schoolId,
        schoolLevel: school.level,
        periodId: selectedPeriod.id,
        referenceYear: selectedRawPeriod?.academicYear.startYear ?? new Date().getFullYear(),
        requiredDocs: selectedPeriod.requiredDocuments,
      })
    : [];

  return {
    school: {
      id: school.id,
      slug: school.slug,
      name: school.name,
      level: school.level,
      city: school.city,
      hasCoordinates: school.latitude !== null && school.longitude !== null,
    },
    academicYears: academicYears.map<AdmissionSelectOption>((ay) => ({ id: ay.id, name: ay.name, detail: ay.status })),
    gradeLevels: gradeLevels.map<AdmissionSelectOption>((gl) => ({ id: gl.id, name: gl.name, detail: `Fase ${gl.phase}` })),
    activeClasses: classGroups.map<AdmissionSelectOption>((cg) => ({ id: cg.id, name: cg.name, detail: cg.gradeLevel.name })),
    periods,
    selectedPeriod,
    applicants,
  };
}
