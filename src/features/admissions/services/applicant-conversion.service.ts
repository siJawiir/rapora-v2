import { hashPassword } from "better-auth/crypto";
import { parseGuardianJson } from "@/features/admissions/repositories/admissions-public.repository";
import type { Prisma } from "@/generated/prisma/client";
import { ActionError } from "@/server/actions/safe-action";
import { prisma, recordAuditLog } from "@/server/db/prisma";

const DEFAULT_GUARDIAN_PASSWORD = "password123";

export interface ConvertApplicantArgs {
  schoolId: string;
  actorId: string;
  applicationId: string;
  classGroupId?: string;
  nis?: string;
  createGuardianAccount: boolean;
}

export interface ConvertApplicantResult {
  studentId: string;
  studentName: string;
  guardianAccountUsername: string | null;
  guardianAccountCreated: boolean;
}

async function provisionGuardianAccount(
  tx: Prisma.TransactionClient,
  args: {
    schoolId: string;
    studentId: string;
    guardianId: string;
    existingGuardianUserId: string | null;
    guardianFullName: string;
    guardianPhone: string;
    guardianEmail: string | null;
    passwordHash: string;
  }
): Promise<{ accountUsername: string | null; accountCreated: boolean }> {
  let guardianUserId = args.existingGuardianUserId;
  let accountUsername: string | null = null;
  let accountCreated = false;

  if (!guardianUserId) {
    const cleanDigits = args.guardianPhone.replace(/\D/g, "");
    const candidateUsername = `wali.${cleanDigits || args.studentId.slice(0, 8)}`;
    const existingUser = await tx.user.findFirst({
      where: {
        OR: [
          { username: candidateUsername },
          ...(args.guardianEmail ? [{ email: args.guardianEmail }] : []),
        ],
      },
      select: { id: true, username: true, email: true },
    });

    if (existingUser) {
      guardianUserId = existingUser.id;
      accountUsername = existingUser.username ?? existingUser.email;
    } else {
      const emailFallback = args.guardianEmail ?? `${candidateUsername}@guardian.rapora.local`;
      const createdUser = await tx.user.create({
        data: {
          name: args.guardianFullName,
          email: emailFallback,
          emailVerified: true,
          username: candidateUsername,
          displayUsername: candidateUsername,
          phone: null,
          mustChangePassword: true,
          status: "ACTIVE",
        },
      });
      await tx.account.create({
        data: {
          userId: createdUser.id,
          accountId: createdUser.id,
          providerId: "credential",
          password: args.passwordHash,
        },
      });
      guardianUserId = createdUser.id;
      accountUsername = candidateUsername;
      accountCreated = true;
    }

    await tx.guardian.update({
      where: { id: args.guardianId },
      data: { userId: guardianUserId },
    });
  }

  const guardianRole = await tx.role.findFirst({
    where: {
      OR: [
        { schoolId: args.schoolId, key: "GUARDIAN" },
        { schoolId: args.schoolId, baseRoleKey: "GUARDIAN" },
        { schoolId: null, key: "GUARDIAN" },
      ],
    },
    select: { id: true },
  });

  if (guardianRole && guardianUserId) {
    const existingMember = await tx.membership.findFirst({
      where: { userId: guardianUserId, schoolId: args.schoolId, roleId: guardianRole.id },
      select: { id: true },
    });
    if (!existingMember) {
      await tx.membership.create({
        data: {
          userId: guardianUserId,
          schoolId: args.schoolId,
          roleId: guardianRole.id,
          status: "ACTIVE",
        },
      });
    }
  }

  return { accountUsername, accountCreated };
}

export async function convertApplicantToStudent(
  args: ConvertApplicantArgs
): Promise<ConvertApplicantResult> {
  const app = await prisma.admissionApplication.findFirst({
    where: { id: args.applicationId, schoolId: args.schoolId },
    include: {
      period: { select: { academicYearId: true, gradeLevelId: true } },
      convertedStudent: { select: { id: true } },
    },
  });

  if (!app) {
    throw new ActionError("Data pendaftar tidak ditemukan.");
  }
  if (app.convertedStudent) {
    throw new ActionError("Pendaftar ini sudah dikonversi menjadi siswa aktif.");
  }
  if (app.status !== "ACCEPTED" && app.status !== "RE_REGISTERED") {
    throw new ActionError("Hanya pendaftar berstatus Diterima atau Daftar Ulang yang dapat dikonversi.");
  }

  let targetClass: { id: string; academicYearId: string } | null = null;
  if (args.classGroupId) {
    targetClass = await prisma.classGroup.findFirst({
      where: { id: args.classGroupId, schoolId: args.schoolId },
      select: { id: true, academicYearId: true },
    });
    if (!targetClass) {
      throw new ActionError("Rombel penempatan tidak ditemukan.");
    }
  }

  const guardianMeta = parseGuardianJson(app.guardianData);
  const passwordHash = args.createGuardianAccount
    ? await hashPassword(DEFAULT_GUARDIAN_PASSWORD)
    : null;

  const result = await prisma.$transaction(async (tx) => {
    const student = await tx.student.create({
      data: {
        schoolId: args.schoolId,
        nis: args.nis ?? null,
        nisn: app.nisn ?? null,
        nikEncrypted: app.nikEncrypted,
        nikHash: app.nikHash,
        fullName: app.fullName,
        gender: app.gender,
        birthPlace: app.birthPlace,
        birthDate: app.birthDate,
        address: app.address,
        previousSchool: app.previousSchool,
        entryDate: new Date(),
        entryGradeLevelId: app.period.gradeLevelId,
        entryType: "NEW",
        status: "ACTIVE",
        admissionApplicationId: app.id,
      },
    });

    if (targetClass) {
      await tx.enrollment.create({
        data: {
          schoolId: args.schoolId,
          studentId: student.id,
          classGroupId: targetClass.id,
          academicYearId: targetClass.academicYearId,
          status: "ACTIVE",
          joinedAt: new Date(),
        },
      });
    }

    let guardian = guardianMeta.phone
      ? await tx.guardian.findFirst({ where: { schoolId: args.schoolId, phone: guardianMeta.phone } })
      : null;

    guardian ??= await tx.guardian.create({
      data: {
        schoolId: args.schoolId,
        fullName: guardianMeta.fullName,
        phone: guardianMeta.phone || null,
        email: guardianMeta.email,
        occupation: guardianMeta.occupation,
        address: app.address,
      },
    });

    await tx.studentGuardian.create({
      data: {
        studentId: student.id,
        guardianId: guardian.id,
        relationship: guardianMeta.relationship,
        isPrimary: true,
        receivesNotification: true,
      },
    });

    const accountInfo =
      args.createGuardianAccount && passwordHash
        ? await provisionGuardianAccount(tx, {
            schoolId: args.schoolId,
            studentId: student.id,
            guardianId: guardian.id,
            existingGuardianUserId: guardian.userId,
            guardianFullName: guardianMeta.fullName,
            guardianPhone: guardianMeta.phone,
            guardianEmail: guardianMeta.email,
            passwordHash,
          })
        : { accountUsername: null, accountCreated: false };

    await tx.admissionApplication.update({
      where: { id: app.id },
      data: { status: "ENROLLED" },
    });

    await tx.admissionStatusLog.create({
      data: {
        applicationId: app.id,
        fromStatus: app.status,
        toStatus: "ENROLLED",
        actorId: args.actorId,
        note: "Dikonversi menjadi siswa aktif sekolah.",
      },
    });

    return {
      studentId: student.id,
      studentName: student.fullName,
      guardianAccountUsername: accountInfo.accountUsername,
      guardianAccountCreated: accountInfo.accountCreated,
    };
  });

  await recordAuditLog({
    schoolId: args.schoolId,
    actorId: args.actorId,
    action: "CONVERT_SPMB_APPLICANT",
    entityType: "AdmissionApplication",
    entityId: app.id,
    after: {
      studentId: result.studentId,
      guardianAccountCreated: result.guardianAccountCreated,
    },
  });

  return result;
}
