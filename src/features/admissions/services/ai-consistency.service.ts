import { z } from "zod";
import type { AiConsistencyReport } from "@/features/admissions/types/admission.types";
import {
  buildDeterministicConsistencyReport,
  DEFAULT_REQUIRED_DOCS,
} from "@/features/admissions/utils/admission-helpers";
import type { Prisma } from "@/generated/prisma/client";
import { ActionError } from "@/server/actions/safe-action";
import { generateStructuredAi } from "@/server/ai/gateway";
import { prisma } from "@/server/db/prisma";

const aiResponseSchema = z.object({
  summary: z.string(),
  recommendation: z.string(),
  extraFlags: z.array(z.string()),
});

function extractRequiredDocTypes(raw: Prisma.JsonValue): string[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_REQUIRED_DOCS.filter((d) => d.required).map((d) => d.type);
  }
  const types: string[] = [];
  for (const item of raw) {
    if (typeof item === "object" && item !== null && "type" in item) {
      const rec = item as Record<string, unknown>;
      if (typeof rec.type === "string" && rec.required !== false) {
        types.push(rec.type);
      }
    }
  }
  return types.length > 0
    ? types
    : DEFAULT_REQUIRED_DOCS.filter((d) => d.required).map((d) => d.type);
}

function extractGuardianPhone(raw: Prisma.JsonValue): string {
  if (typeof raw !== "object" || raw === null) return "";
  const rec = raw as Record<string, unknown>;
  return typeof rec.phone === "string" ? rec.phone : "";
}

export async function runAiConsistencyCheck(args: {
  schoolId: string;
  userId: string;
  applicationId: string;
}): Promise<AiConsistencyReport> {
  const app = await prisma.admissionApplication.findFirst({
    where: { id: args.applicationId, schoolId: args.schoolId },
    include: {
      school: { select: { level: true, name: true } },
      period: {
        select: {
          requiredDocuments: true,
          academicYear: { select: { startYear: true } },
        },
      },
      track: { select: { name: true } },
      documents: { select: { type: true, status: true } },
    },
  });

  if (!app) {
    throw new ActionError("Data pendaftaran tidak ditemukan.");
  }

  const duplicateMatchesCount = await prisma.admissionApplication.count({
    where: {
      periodId: app.periodId,
      id: { not: app.id },
      birthDate: app.birthDate,
      fullName: { equals: app.fullName, mode: "insensitive" },
    },
  });

  const referenceYear = app.period.academicYear.startYear;
  const requiredDocTypes = extractRequiredDocTypes(app.period.requiredDocuments);
  const guardianPhone = extractGuardianPhone(app.guardianData);

  const baseReport = buildDeterministicConsistencyReport({
    level: app.school.level,
    birthDate: app.birthDate,
    referenceYear,
    requiredDocTypes,
    uploadedDocuments: app.documents,
    duplicateMatchesCount,
    guardianPhone,
  });

  if (!process.env.DEEPSEEK_API_KEY) {
    return baseReport;
  }

  try {
    const prompt = [
      `Verifikasi konsistensi SPMB jenjang ${app.school.level}, jalur ${app.track.name}.`,
      `Nama siswa: ${app.fullName}, JK: ${app.gender}, jarak domisili: ${app.distanceMeters ?? "tidak diisi"} meter.`,
      `Hasil pemeriksaan usia: ${baseReport.ageSummary}`,
      `Ringkasan dokumen: ${baseReport.documentsSummary}`,
      `Potensi duplikasi periode sama: ${duplicateMatchesCount} kasus.`,
      `Temuan aturan: ${baseReport.issues.map((i) => `${i.title} (${i.detail})`).join("; ") || "Tidak ada temuan kritis."}`,
      "Berikan ringkasan singkat dan 1 rekomendasi tindakan panitia dalam Bahasa Indonesia yang ringkas.",
    ].join("\n");

    const aiRes = await generateStructuredAi({
      system:
        "Anda adalah asisten panitia SPMB sekolah di Indonesia. Jawab singkat, faktual, dan objektif tanpa menyebut data sensitif.",
      prompt,
      schema: aiResponseSchema,
      piiEntities: [{ role: "SISWA", name: app.fullName }],
    });

    await prisma.aiGeneration.create({
      data: {
        schoolId: args.schoolId,
        userId: args.userId,
        feature: "DOCUMENT_EXTRACTION",
        provider: aiRes.provider,
        model: aiRes.modelId,
        promptVersion: 1,
        input: { applicationId: app.id, risk: baseReport.overallRisk },
        output: aiRes.output.summary,
        tokensIn: aiRes.tokensIn,
        tokensOut: aiRes.tokensOut,
        latencyMs: aiRes.latencyMs,
        outcome: "PENDING",
        entityType: "AdmissionApplication",
        entityId: app.id,
      },
    });

    const extraIssues = aiRes.output.extraFlags.map((flag) => ({
      severity: "INFO" as const,
      title: "Catatan Asisten AI",
      detail: flag,
    }));

    return {
      ...baseReport,
      recommendation: aiRes.output.recommendation || baseReport.recommendation,
      aiSummary: aiRes.output.summary,
      issues: [...baseReport.issues, ...extraIssues],
      usedAi: true,
    };
  } catch {
    return baseReport;
  }
}
