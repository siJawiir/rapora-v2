import { isEarlyChildhoodScope } from "@/config/education-levels";
import { prisma } from "@/server/db/prisma";

export type VerifiedDocumentType =
  | "REPORT_CARD"
  | "PAUD_STTB"
  | "SKL"
  | "TRANSFER_LETTER";

export interface PublicDocumentVerificationResult {
  valid: boolean;
  verificationCode: string;
  documentType?: VerifiedDocumentType;
  documentLabel?: string;
  schoolName?: string;
  academicYearName?: string;
  periodName?: string;
  className?: string;
  maskedStudentName?: string;
  version?: number;
  issuedAt?: string | null;
  extraNote?: string | null;
}

function maskPublicStudentName(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => {
      if (part.length <= 2) return `${part.charAt(0)}*`;
      return `${part.slice(0, 2)}${"*".repeat(Math.min(4, part.length - 2))}`;
    })
    .join(" ");
}

export async function getPublicDocumentVerification(
  code: string
): Promise<PublicDocumentVerificationResult> {
  const normalized = code.trim();
  if (!normalized) {
    return { valid: false, verificationCode: code };
  }

  // 1. Cek Rapor Digital terbit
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
  if (rc?.status === "PUBLISHED") {
    return {
      valid: true,
      verificationCode: normalized,
      documentType: "REPORT_CARD",
      documentLabel: "Rapor Digital Resmi",
      schoolName: rc.school.name,
      academicYearName: rc.reportPeriod.term.academicYear.name,
      periodName: rc.reportPeriod.name,
      className: rc.classGroup.name,
      maskedStudentName: maskPublicStudentName(rc.student.fullName),
      version: rc.version,
      issuedAt: rc.publishedAt ? rc.publishedAt.toISOString() : null,
    };
  }

  // 2. Cek STTB PAUD / SKL Kelulusan
  const grad = await prisma.graduate.findFirst({
    where: {
      sklNumber: normalized,
      result: "GRADUATED",
      batch: { status: { in: ["FINALIZED", "ANNOUNCED", "CLOSED"] } },
    },
    include: {
      batch: {
        include: {
          school: { select: { name: true, level: true } },
          academicYear: { select: { name: true } },
        },
      },
      student: { select: { fullName: true } },
    },
  });
  if (grad) {
    const isPaud = isEarlyChildhoodScope(grad.batch.school.level);
    return {
      valid: true,
      verificationCode: normalized,
      documentType: isPaud ? "PAUD_STTB" : "SKL",
      documentLabel: isPaud
        ? "Surat Keterangan Selesai Belajar PAUD / STTB"
        : "Surat Keterangan Lulus (SKL)",
      schoolName: grad.batch.school.name,
      academicYearName: grad.batch.academicYear.name,
      periodName: grad.batch.name,
      maskedStudentName: maskPublicStudentName(grad.student.fullName),
      issuedAt: grad.batch.graduationDate
        ? grad.batch.graduationDate.toISOString()
        : null,
      extraNote: grad.diplomaNumber ? `No. Ijazah/STTB: ${grad.diplomaNumber}` : null,
    };
  }

  // 3. Cek Surat Keterangan Pindah Sekolah
  const transfer = await prisma.studentTransfer.findFirst({
    where: {
      letterNumber: normalized,
      direction: "OUT",
      status: "APPROVED",
    },
    include: {
      school: { select: { name: true } },
      student: { select: { fullName: true } },
    },
  });
  if (transfer) {
    return {
      valid: true,
      verificationCode: normalized,
      documentType: "TRANSFER_LETTER",
      documentLabel: "Surat Keterangan Pindah Sekolah",
      schoolName: transfer.school.name,
      maskedStudentName: maskPublicStudentName(transfer.student.fullName),
      issuedAt: transfer.date.toISOString(),
      extraNote: `Sekolah tujuan: ${transfer.otherSchool}`,
    };
  }

  return { valid: false, verificationCode: normalized };
}
