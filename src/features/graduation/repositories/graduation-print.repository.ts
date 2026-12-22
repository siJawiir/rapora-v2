import { isEarlyChildhoodScope } from "@/config/education-levels";
import type {
  PrintableGraduationCertificateData,
  PrintableTransferLetterData,
} from "@/features/graduation/types/graduation.types";
import { prisma } from "@/server/db/prisma";

export async function getPrintableGraduationCertificate(args: {
  schoolId: string;
  batchId: string;
  graduateId: string;
}): Promise<PrintableGraduationCertificateData | null> {
  const graduate = await prisma.graduate.findFirst({
    where: {
      id: args.graduateId,
      batchId: args.batchId,
      batch: { schoolId: args.schoolId },
    },
    include: {
      batch: {
        include: {
          academicYear: { select: { id: true, name: true } },
          school: {
            select: {
              name: true,
              npsn: true,
              address: true,
              city: true,
              level: true,
              governingBody: true,
              phone: true,
              email: true,
              principalStaffId: true,
              foundation: { select: { name: true } },
            },
          },
        },
      },
      student: {
        include: {
          enrollments: {
            include: {
              classGroup: {
                include: { gradeLevel: { select: { phase: true } } },
              },
            },
            orderBy: { joinedAt: "desc" },
            take: 1,
          },
          reportCards: {
            select: {
              reportPeriod: { select: { term: { select: { academicYearId: true, type: true } } } },
              subjects: {
                select: {
                  finalScore: true,
                  predicate: true,
                  description: true,
                  subject: { select: { code: true, name: true } },
                },
                orderBy: { reportOrder: "asc" },
              },
            },
            orderBy: { createdAt: "desc" },
            take: 2,
          },
          tkaResults: { orderBy: { subjectName: "asc" } },
        },
      },
    },
  });

  if (!graduate) return null;

  const principal = graduate.batch.school.principalStaffId
    ? await prisma.staff.findFirst({
        where: { id: graduate.batch.school.principalStaffId, schoolId: args.schoolId },
        select: { fullName: true, nip: true },
      })
    : null;

  const latestEnrollment = graduate.student.enrollments.at(0);
  const phase = latestEnrollment?.classGroup.gradeLevel.phase ?? "FONDASI";
  const batchReportCard =
    graduate.student.reportCards.find(
      (rc) => rc.reportPeriod.term.academicYearId === graduate.batch.academicYear.id
    ) ?? graduate.student.reportCards.at(0);

  return {
    batch: {
      id: graduate.batch.id,
      name: graduate.batch.name,
      status: graduate.batch.status,
      graduationDate: graduate.batch.graduationDate
        ? graduate.batch.graduationDate.toISOString().slice(0, 10)
        : null,
      academicYearName: graduate.batch.academicYear.name,
    },
    graduate: {
      id: graduate.id,
      result: graduate.result,
      finalAverage: graduate.finalAverage !== null ? Number(graduate.finalAverage) : null,
      sklNumber: graduate.sklNumber,
      diplomaNumber: graduate.diplomaNumber,
      nextSchool: graduate.nextSchool,
      notes: graduate.notes,
    },
    student: {
      fullName: graduate.student.fullName,
      nis: graduate.student.nis,
      nisn: graduate.student.nisn,
      gender: graduate.student.gender,
      birthPlace: graduate.student.birthPlace,
      birthDate: graduate.student.birthDate.toISOString().slice(0, 10),
      className: latestEnrollment?.classGroup.name ?? null,
      phase,
    },
    school: {
      name: graduate.batch.school.name,
      npsn: graduate.batch.school.npsn,
      address: graduate.batch.school.address,
      city: graduate.batch.school.city,
      level: graduate.batch.school.level,
      governingBody: graduate.batch.school.governingBody,
      foundationName: graduate.batch.school.foundation?.name ?? null,
      phone: graduate.batch.school.phone,
      email: graduate.batch.school.email,
      principalName: principal?.fullName ?? null,
      principalNip: principal?.nip ?? null,
      isEarlyChildhood: isEarlyChildhoodScope(graduate.batch.school.level, phase),
    },
    subjects: (batchReportCard?.subjects ?? []).map((s) => ({
      code: s.subject.code,
      name: s.subject.name,
      finalScore: s.finalScore !== null ? Number(s.finalScore) : null,
      predicate: s.predicate,
      description: s.description,
    })),
    tkaResults: graduate.student.tkaResults.map((t) => ({
      id: t.id,
      subjectName: t.subjectName,
      score: Number(t.score),
      category: t.category,
      certificateNo: t.certificateNo,
    })),
  };
}

export async function getPrintableTransferLetter(args: {
  schoolId: string;
  transferId: string;
}): Promise<PrintableTransferLetterData | null> {
  const transfer = await prisma.studentTransfer.findFirst({
    where: { id: args.transferId, schoolId: args.schoolId },
    include: {
      school: {
        select: {
          name: true,
          npsn: true,
          address: true,
          city: true,
          governingBody: true,
          phone: true,
          email: true,
          principalStaffId: true,
          foundation: { select: { name: true } },
        },
      },
      student: {
        include: {
          enrollments: {
            include: { classGroup: { select: { name: true } } },
            orderBy: { joinedAt: "desc" },
            take: 1,
          },
        },
      },
    },
  });

  if (!transfer) return null;

  const principal = transfer.school.principalStaffId
    ? await prisma.staff.findFirst({
        where: { id: transfer.school.principalStaffId, schoolId: args.schoolId },
        select: { fullName: true, nip: true },
      })
    : null;

  return {
    transfer: {
      id: transfer.id,
      direction: transfer.direction,
      date: transfer.date.toISOString().slice(0, 10),
      otherSchool: transfer.otherSchool,
      reason: transfer.reason,
      letterNumber: transfer.letterNumber,
    },
    student: {
      fullName: transfer.student.fullName,
      nis: transfer.student.nis,
      nisn: transfer.student.nisn,
      gender: transfer.student.gender,
      birthPlace: transfer.student.birthPlace,
      birthDate: transfer.student.birthDate.toISOString().slice(0, 10),
      className: transfer.student.enrollments.at(0)?.classGroup.name ?? null,
      address: transfer.student.address,
    },
    school: {
      name: transfer.school.name,
      npsn: transfer.school.npsn,
      address: transfer.school.address,
      city: transfer.school.city,
      governingBody: transfer.school.governingBody,
      foundationName: transfer.school.foundation?.name ?? null,
      phone: transfer.school.phone,
      email: transfer.school.email,
      principalName: principal?.fullName ?? null,
      principalNip: principal?.nip ?? null,
    },
  };
}
