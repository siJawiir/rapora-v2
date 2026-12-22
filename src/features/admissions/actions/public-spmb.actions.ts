"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { parseRequiredDocs } from "@/features/admissions/repositories/admissions-public.repository";
import {
  publicLookupStatusSchema,
  publicSubmitApplicationSchema,
  resubmitDocumentSchema,
} from "@/features/admissions/schemas/admission.schemas";
import { calculateDistanceMeters } from "@/features/admissions/selection-engine";
import type { PublicStatusLookupResult } from "@/features/admissions/types/admission.types";
import { generateRegistrationNumber } from "@/features/admissions/utils/admission-helpers";
import { maskNikValue } from "@/lib/nik-mask";
import { encryptSensitive, hashBlindIndex } from "@/server/crypto/encryption";
import { prisma } from "@/server/db/prisma";
import { deletePrivateFile } from "@/server/storage/r2";

async function verifySchoolFileIds(schoolId: string, fileIds: readonly string[]): Promise<boolean> {
  const uniqueIds = Array.from(new Set(fileIds));
  if (uniqueIds.length === 0) return true;
  const count = await prisma.fileObject.count({ where: { id: { in: uniqueIds }, schoolId } });
  return count === uniqueIds.length;
}

async function cleanupOrphanedFileObject(schoolId: string, fileId: string): Promise<void> {
  try {
    if ((await prisma.admissionDocument.count({ where: { fileId } })) > 0) return;
    const oldFile = await prisma.fileObject.findFirst({ where: { id: fileId, schoolId }, select: { id: true, bucket: true, key: true } });
    if (!oldFile) return;
    await deletePrivateFile({ bucket: oldFile.bucket, key: oldFile.key });
    await prisma.fileObject.delete({ where: { id: oldFile.id } });
  } catch {
    // Best-effort cleanup so re-upload succeeds even if storage delete fails.
  }
}

export async function submitPublicApplicationAction(
  rawInput: unknown
): Promise<{ ok: true; registrationNumber: string; fullName: string; trackName: string } | { ok: false; error: string }> {
  const parsed = publicSubmitApplicationSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues.at(0)?.message ?? "Periksa kembali kelengkapan formulir Anda." };
  }

  const input = parsed.data;
  const period = await prisma.admissionPeriod.findFirst({
    where: { id: input.periodId, status: "OPEN", school: { slug: input.schoolSlug } },
    include: {
      school: { select: { id: true, slug: true, latitude: true, longitude: true } },
      academicYear: { select: { endYear: true } },
      tracks: { where: { id: input.trackId }, select: { id: true, name: true } },
    },
  });

  const track = period?.tracks.at(0);
  if (!period || !track) return { ok: false, error: "Periode atau jalur pendaftaran tidak aktif." };

  if (!(await verifySchoolFileIds(period.school.id, input.documents.map((d) => d.fileId)))) {
    return { ok: false, error: "Salah satu berkas unggahan tidak valid untuk sekolah ini." };
  }

  const nikHash = hashBlindIndex(input.nik);
  const duplicateNik = await prisma.admissionApplication.findFirst({
    where: { periodId: period.id, nikHash },
    select: { registrationNumber: true },
  });
  if (duplicateNik) {
    return { ok: false, error: `NIK ini sudah terdaftar pada periode ini (No. Registrasi: ${duplicateNik.registrationNumber}).` };
  }

  const nikEncrypted = encryptSensitive(input.nik);
  const nikMasked = maskNikValue(input.nik);
  const regNumber = generateRegistrationNumber(period.academicYear.endYear, randomUUID());
  const birthDate = new Date(`${input.birthDate}T00:00:00.000Z`);

  const hasCoords =
    input.latitude !== null && input.latitude !== undefined &&
    input.longitude !== null && input.longitude !== undefined &&
    period.school.latitude !== null && period.school.longitude !== null;
  const distanceMeters = hasCoords
    ? calculateDistanceMeters(Number(period.school.latitude), Number(period.school.longitude), input.latitude ?? 0, input.longitude ?? 0)
    : null;

  const guestEmail = `spmb.${regNumber.toLowerCase()}@guest.rapora.local`;
  const app = await prisma.$transaction(async (tx) => {
    const guestUser = await tx.user.create({
      data: { name: input.guardianName, email: guestEmail, emailVerified: false, status: "ACTIVE" },
    });
    const createdApp = await tx.admissionApplication.create({
      data: {
        schoolId: period.school.id,
        periodId: period.id,
        trackId: track.id,
        registrationNumber: regNumber,
        applicantUserId: guestUser.id,
        fullName: input.fullName,
        nikEncrypted,
        nikHash,
        nikMasked,
        nisn: input.nisn ?? null,
        gender: input.gender,
        birthPlace: input.birthPlace,
        birthDate,
        previousSchool: input.previousSchool ?? null,
        address: input.address,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        distanceMeters,
        studentData: { achievementScore: input.achievementScore ?? null },
        guardianData: {
          fullName: input.guardianName,
          relationship: input.guardianRelation,
          phone: input.guardianPhone,
          email: input.guardianEmail ?? null,
          occupation: input.guardianOccupation ?? null,
        },
        status: "SUBMITTED",
        submittedAt: new Date(),
      },
    });
    await tx.admissionDocument.createMany({
      data: input.documents.map((doc) => ({ applicationId: createdApp.id, type: doc.type, fileId: doc.fileId, status: "PENDING" })),
    });
    await tx.admissionStatusLog.create({
      data: { applicationId: createdApp.id, fromStatus: null, toStatus: "SUBMITTED", note: "Pendaftaran dikirim melalui portal SPMB publik." },
    });
    return createdApp;
  });

  revalidatePath("/app/admissions");
  revalidatePath(`/spmb/${period.school.slug}`);
  return { ok: true, registrationNumber: app.registrationNumber, fullName: app.fullName, trackName: track.name };
}

export async function lookupPublicApplicationStatusAction(
  rawInput: unknown
): Promise<{ ok: true; data: PublicStatusLookupResult } | { ok: false; error: string }> {
  const parsed = publicLookupStatusSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues.at(0)?.message ?? "Data pencarian tidak valid." };
  }

  const targetBirthDate = new Date(`${parsed.data.birthDate}T00:00:00.000Z`);
  const app = await prisma.admissionApplication.findFirst({
    where: {
      registrationNumber: parsed.data.registrationNumber.toUpperCase(),
      birthDate: targetBirthDate,
      school: { slug: parsed.data.schoolSlug },
    },
    include: {
      period: { select: { name: true, requiredDocuments: true, gradeLevel: { select: { name: true } } } },
      track: { select: { name: true } },
      documents: { orderBy: { createdAt: "asc" } },
      statusLogs: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!app) return { ok: false, error: "Nomor registrasi atau tanggal lahir tidak cocok di sekolah ini." };

  const labelMap = new Map(parseRequiredDocs(app.period.requiredDocuments).map((d) => [d.type, d.label]));
  return {
    ok: true,
    data: {
      registrationNumber: app.registrationNumber,
      fullName: app.fullName,
      periodName: app.period.name,
      trackName: app.track.name,
      gradeLevelName: app.period.gradeLevel.name,
      status: app.status,
      submittedAt: app.submittedAt ? app.submittedAt.toISOString().slice(0, 10) : null,
      decisionNote: app.decisionNote,
      rank: app.rank,
      documents: app.documents.map((d) => ({ id: d.id, type: d.type, label: labelMap.get(d.type) ?? d.type, status: d.status, note: d.note })),
      logs: app.statusLogs.map((l) => ({ toStatus: l.toStatus, note: l.note, createdAt: l.createdAt.toISOString() })),
    },
  };
}

export async function resubmitPublicDocumentAction(
  rawInput: unknown
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = resubmitDocumentSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: "Data unggah ulang dokumen tidak valid." };

  const targetBirthDate = new Date(`${parsed.data.birthDate}T00:00:00.000Z`);
  const doc = await prisma.admissionDocument.findFirst({
    where: {
      id: parsed.data.documentId,
      application: {
        registrationNumber: parsed.data.registrationNumber.toUpperCase(),
        birthDate: targetBirthDate,
        school: { slug: parsed.data.schoolSlug },
      },
    },
    include: { application: { select: { id: true, schoolId: true, status: true } } },
  });

  if (!doc) return { ok: false, error: "Dokumen tidak ditemukan atau kredensial tidak cocok." };
  if (!(await verifySchoolFileIds(doc.application.schoolId, [parsed.data.newFileId]))) {
    return { ok: false, error: "Berkas unggahan ulang tidak valid untuk sekolah ini." };
  }

  const oldFileId = doc.fileId;
  await prisma.$transaction(async (tx) => {
    await tx.admissionDocument.update({ where: { id: doc.id }, data: { fileId: parsed.data.newFileId, status: "PENDING", note: null } });
    if (doc.application.status === "REVISION_NEEDED") {
      await tx.admissionApplication.update({ where: { id: doc.application.id }, data: { status: "SUBMITTED" } });
      await tx.admissionStatusLog.create({
        data: { applicationId: doc.application.id, fromStatus: "REVISION_NEEDED", toStatus: "SUBMITTED", note: "Orang tua mengunggah ulang dokumen perbaikan." },
      });
    }
  });

  if (oldFileId !== parsed.data.newFileId) {
    await cleanupOrphanedFileObject(doc.application.schoolId, oldFileId);
  }
  revalidatePath("/app/admissions");
  return { ok: true };
}
