import type {
  GuardianJsonData,
  PublicSpmbSchoolData,
  RequiredDocRule,
} from "@/features/admissions/types/admission.types";
import { DEFAULT_REQUIRED_DOCS } from "@/features/admissions/utils/admission-helpers";
import type { Prisma } from "@/generated/prisma/client";
import { decryptSensitive, maskNik } from "@/server/crypto/encryption";
import { prisma } from "@/server/db/prisma";

export function parseRequiredDocs(raw: Prisma.JsonValue): RequiredDocRule[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_REQUIRED_DOCS;
  }
  const parsed: RequiredDocRule[] = [];
  for (const item of raw) {
    if (typeof item === "object" && item !== null && "type" in item && "label" in item) {
      const rec = item as Record<string, unknown>;
      if (typeof rec.type === "string" && typeof rec.label === "string") {
        parsed.push({
          type: rec.type,
          label: rec.label,
          required: rec.required !== false,
        });
      }
    }
  }
  return parsed.length > 0 ? parsed : DEFAULT_REQUIRED_DOCS;
}

export function parseGuardianJson(raw: Prisma.JsonValue): GuardianJsonData {
  const obj = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const relationRaw = obj.relationship;
  const relationship =
    relationRaw === "AYAH" || relationRaw === "IBU" ? relationRaw : "WALI";
  return {
    fullName: typeof obj.fullName === "string" && obj.fullName ? obj.fullName : "Orang Tua / Wali",
    relationship,
    phone: typeof obj.phone === "string" ? obj.phone : "—",
    email: typeof obj.email === "string" && obj.email ? obj.email : null,
    occupation: typeof obj.occupation === "string" && obj.occupation ? obj.occupation : null,
  };
}

export function parseAchievementScore(raw: Prisma.JsonValue): number | null {
  if (typeof raw !== "object" || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  return typeof obj.achievementScore === "number" ? obj.achievementScore : null;
}

export function safeMaskNik(nikEncrypted: string | null): string {
  if (!nikEncrypted) return "—";
  try {
    return maskNik(decryptSensitive(nikEncrypted));
  } catch {
    return "****************";
  }
}

export async function getPublicSchoolSpmbData(
  schoolSlug: string
): Promise<PublicSpmbSchoolData | null> {
  const school = await prisma.school.findUnique({
    where: { slug: schoolSlug },
    select: {
      id: true,
      slug: true,
      name: true,
      level: true,
      city: true,
      address: true,
      phone: true,
      latitude: true,
      longitude: true,
    },
  });
  if (!school) return null;

  const openPeriods = await prisma.admissionPeriod.findMany({
    where: { schoolId: school.id, status: "OPEN" },
    orderBy: { openAt: "asc" },
    include: {
      academicYear: { select: { name: true } },
      gradeLevel: { select: { name: true } },
      tracks: {
        orderBy: { createdAt: "asc" },
        include: {
          _count: { select: { applications: true } },
        },
      },
    },
  });

  return {
    school: {
      ...school,
      latitude: school.latitude !== null ? Number(school.latitude) : null,
      longitude: school.longitude !== null ? Number(school.longitude) : null,
    },
    openPeriods: openPeriods.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      gradeLevelName: p.gradeLevel.name,
      academicYearName: p.academicYear.name,
      capacity: p.capacity,
      openAt: p.openAt.toISOString().slice(0, 10),
      closeAt: p.closeAt.toISOString().slice(0, 10),
      requiredDocuments: parseRequiredDocs(p.requiredDocuments),
      tracks: p.tracks.map((t) => ({
        id: t.id,
        type: t.type,
        name: t.name,
        quotaCount: t.quotaCount ?? 0,
        submittedCount: t._count.applications,
      })),
    })),
  };
}
