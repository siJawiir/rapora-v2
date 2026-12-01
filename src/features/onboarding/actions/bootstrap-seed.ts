import {
  GRADE_LEVEL_PRESETS,
  GRADING_POLICY_PRESETS,
  getSubjectPresetForLevel,
} from "@/config/curriculum-presets";
import {
  type EducationLevelValue,
  isMadrasahLevel,
  isPaudLevel,
  slugifySchoolName,
} from "@/config/education-levels";
import type { BootstrapSchoolInput } from "@/features/onboarding/schemas/onboarding.schemas";
import type { Prisma } from "@/generated/prisma/client";
import { emptyToNull } from "@/lib/utils";
import { SYSTEM_ROLE_KEYS } from "@/server/authz/permissions";
import { DEFAULT_ROLE_PERMISSIONS } from "@/server/authz/role-presets";

function resolveDefaultPolicyScale(
  level: EducationLevelValue,
  curriculumType: "KURIKULUM_NASIONAL" | "KURIKULUM_2013"
): "NUMERIC_100" | "QUALITATIVE" | "K13_DUAL" {
  if (isPaudLevel(level)) return "QUALITATIVE";
  if (curriculumType === "KURIKULUM_2013") return "K13_DUAL";
  return "NUMERIC_100";
}

function resolveDefaultAiTone(level: EducationLevelValue): string {
  if (isMadrasahLevel(level)) return "ISLAMI";
  if (isPaudLevel(level)) return "HANGAT_PAUD";
  return "NETRAL";
}

async function ensureAdminRoleId(
  tx: Prisma.TransactionClient
): Promise<string> {
  const existing = await tx.role.findFirst({
    where: { schoolId: null, key: SYSTEM_ROLE_KEYS.SCHOOL_ADMIN },
    select: { id: true },
  });
  if (existing) return existing.id;

  const def = DEFAULT_ROLE_PERMISSIONS.SCHOOL_ADMIN;
  const created = await tx.role.create({
    data: {
      schoolId: null,
      key: SYSTEM_ROLE_KEYS.SCHOOL_ADMIN,
      name: def.name,
      description: def.description,
      permissions: def.permissions,
      isSystem: true,
    },
    select: { id: true },
  });
  return created.id;
}

async function seedPeriodAndPolicies(
  tx: Prisma.TransactionClient,
  schoolId: string,
  input: BootstrapSchoolInput
): Promise<{ academicYearId: string; defaultPolicyId: string }> {
  const [startYearStr, endYearStr] = input.academicYearName.split("/");
  const startYear = Number(startYearStr);
  const endYear = Number(endYearStr);

  const academicYear = await tx.academicYear.create({
    data: {
      schoolId,
      name: input.academicYearName,
      startYear,
      endYear,
      curriculumType: input.curriculumType,
      startDate: new Date(`${startYear}-07-13`),
      endDate: new Date(`${endYear}-06-18`),
      status: "ACTIVE",
    },
  });

  await tx.term.createMany({
    data: [
      {
        schoolId,
        academicYearId: academicYear.id,
        type: "GANJIL",
        name: "Semester Ganjil",
        startDate: new Date(`${startYear}-07-13`),
        endDate: new Date(`${startYear}-12-19`),
        status: "ACTIVE",
      },
      {
        schoolId,
        academicYearId: academicYear.id,
        type: "GENAP",
        name: "Semester Genap",
        startDate: new Date(`${endYear}-01-05`),
        endDate: new Date(`${endYear}-06-18`),
        status: "PLANNING",
      },
    ],
  });

  const policies = await Promise.all(
    GRADING_POLICY_PRESETS.map((preset) =>
      tx.gradingPolicy.create({
        data: {
          schoolId,
          name: preset.name,
          curriculumType: preset.curriculumType,
          scaleType: preset.scaleType,
          defaultKktp: preset.defaultKktp,
          components: preset.components,
          predicateRanges: preset.predicateRanges ?? undefined,
          qualitativeScale: preset.qualitativeScale ?? undefined,
          isPreset: true,
        },
      })
    )
  );

  const targetScale = resolveDefaultPolicyScale(
    input.level,
    input.curriculumType
  );
  const defaultPolicy =
    policies.find((p) => p.scaleType === targetScale) ?? policies[0];

  return { academicYearId: academicYear.id, defaultPolicyId: defaultPolicy.id };
}

async function seedLevelsAndSubjects(
  tx: Prisma.TransactionClient,
  schoolId: string,
  academicYearId: string,
  defaultPolicyId: string,
  input: BootstrapSchoolInput
): Promise<void> {
  const createdLevels = await Promise.all(
    GRADE_LEVEL_PRESETS[input.level].map((gl) =>
      tx.gradeLevel.create({
        data: {
          schoolId,
          name: gl.name,
          numericLevel: gl.numericLevel,
          phase: gl.phase,
          educationLevel: input.level,
          isFinal: gl.isFinal,
          order: gl.order,
        },
      })
    )
  );

  const createdSubjects = await Promise.all(
    getSubjectPresetForLevel(input.level).map((sub) =>
      tx.subject.create({
        data: {
          schoolId,
          code: sub.code,
          name: sub.name,
          shortName: sub.shortName,
          kind: sub.kind,
          group: sub.group,
          isHomeroomDefault: sub.isHomeroomDefault,
          status: "ACTIVE",
        },
      })
    )
  );

  const rows = createdLevels.flatMap((gl) =>
    createdSubjects.map((sub, idx) => ({
      schoolId,
      academicYearId,
      gradeLevelId: gl.id,
      subjectId: sub.id,
      curriculumType: input.curriculumType,
      gradingPolicyId: defaultPolicyId,
      reportOrder: idx + 1,
      isMandatory: sub.group !== "ELECTIVE",
    }))
  );

  if (rows.length > 0) {
    await tx.gradeSubject.createMany({ data: rows });
  }
}

export async function seedBootstrapSchoolData(
  tx: Prisma.TransactionClient,
  input: BootstrapSchoolInput,
  createdUserId: string
): Promise<{ schoolId: string }> {
  const adminRoleId = await ensureAdminRoleId(tx);
  const school = await tx.school.create({
    data: {
      slug: slugifySchoolName(input.schoolName),
      name: input.schoolName,
      level: input.level,
      isMadrasah: isMadrasahLevel(input.level),
      ownership: input.ownership,
      npsn: emptyToNull(input.npsn),
      address: input.address,
      city: emptyToNull(input.city),
      settings: { aiTone: resolveDefaultAiTone(input.level) },
    },
  });

  await tx.staff.create({
    data: {
      schoolId: school.id,
      userId: createdUserId,
      fullName: input.adminName,
      gender: input.adminGender,
      email: input.adminEmail,
      position: "Administrator Sekolah",
      status: "ACTIVE",
    },
  });

  await tx.membership.create({
    data: {
      userId: createdUserId,
      schoolId: school.id,
      roleId: adminRoleId,
      status: "ACTIVE",
    },
  });

  const { academicYearId, defaultPolicyId } = await seedPeriodAndPolicies(
    tx,
    school.id,
    input
  );
  await seedLevelsAndSubjects(
    tx,
    school.id,
    academicYearId,
    defaultPolicyId,
    input
  );

  await tx.auditLog.create({
    data: {
      schoolId: school.id,
      actorId: createdUserId,
      action: "school.bootstrap",
      entityType: "School",
      entityId: school.id,
      after: {
        schoolName: school.name,
        level: school.level,
        curriculumType: input.curriculumType,
      },
    },
  });

  return { schoolId: school.id };
}
