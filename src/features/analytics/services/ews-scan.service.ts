import { z } from "zod";
import { isEarlyChildhoodScope } from "@/config/education-levels";
import {
  evaluateStudentRisk,
  type StudentRiskEvaluation,
} from "@/features/analytics/utils/ews-engine";
import type { EducationLevel } from "@/generated/prisma/client";
import { executeSchoolAiTask } from "@/server/ai/execute-task";
import { prisma, recordAuditLog } from "@/server/db/prisma";

const aiEwsSchema = z.object({
  explanation: z.string(),
  recommendations: z.array(z.string()).min(1).max(3),
});

function groupByStudentId<T extends { studentId: string }>(
  items: readonly T[]
): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const list = map.get(item.studentId);
    if (list) list.push(item);
    else map.set(item.studentId, [item]);
  }
  return map;
}

async function persistEvaluatedInsight(args: {
  schoolId: string;
  actorId: string;
  level: EducationLevel;
  studentId: string;
  studentName: string;
  classGroupId: string;
  className: string;
  evalRes: StudentRiskEvaluation;
  existingId: string | undefined;
  allowAiEnrich: boolean;
}): Promise<boolean> {
  let finalExplanation = args.evalRes.explanation;
  let finalRecommendations = args.evalRes.recommendations;
  let usedAi = false;

  if (args.allowAiEnrich && Boolean(process.env.DEEPSEEK_API_KEY)) {
    usedAi = true;
    try {
      const aiRes = await executeSchoolAiTask({
        schoolId: args.schoolId,
        userId: args.actorId,
        feature: "EARLY_WARNING",
        system:
          "Anda adalah konselor pedagogik sekolah di Indonesia. Berikan penjelasan singkat internal untuk wali kelas dan maksimal 3 langkah pendampingan positif.",
        prompt: `Siswa ${args.studentName} (rombel ${args.className}, jenjang ${args.level}) memiliki skor risiko ${args.evalRes.riskScore}. Faktor: ${args.evalRes.factors.join(" ")}`,
        schema: aiEwsSchema,
        piiEntities: [{ role: "SISWA", name: args.studentName }],
        entityType: "Student",
        entityId: args.studentId,
        inputSummary: { studentId: args.studentId, riskScore: args.evalRes.riskScore },
      });
      finalExplanation = aiRes.output.explanation;
      finalRecommendations = aiRes.output.recommendations;
    } catch {
      // Fallback ke penjelasan deterministik
    }
  }

  const insightData = {
    riskScore: args.evalRes.riskScore,
    className: args.className,
    factors: args.evalRes.factors,
    recommendations: finalRecommendations,
  };

  if (args.existingId) {
    await prisma.aiInsight.update({
      where: { id: args.existingId },
      data: {
        severity: args.evalRes.severity,
        title: args.evalRes.title,
        explanation: finalExplanation,
        data: insightData,
      },
    });
  } else {
    await prisma.aiInsight.create({
      data: {
        schoolId: args.schoolId,
        type: "EARLY_WARNING",
        severity: args.evalRes.severity,
        studentId: args.studentId,
        classGroupId: args.classGroupId,
        title: args.evalRes.title,
        explanation: finalExplanation,
        data: insightData,
        status: "OPEN",
      },
    });
  }

  return usedAi;
}

export async function scanAndPersistEwsInsights(args: {
  schoolId: string;
  actorId: string;
  allowedClassGroupIds?: readonly string[] | null;
  targetClassGroupId?: string;
}): Promise<{ scannedCount: number; flaggedCount: number }> {
  const [school, activeTerm, enrollments] = await Promise.all([
    prisma.school.findUniqueOrThrow({
      where: { id: args.schoolId },
      select: { level: true },
    }),
    prisma.term.findFirst({
      where: { schoolId: args.schoolId, status: "ACTIVE", academicYear: { status: "ACTIVE" } },
      orderBy: { startDate: "desc" },
      select: { id: true },
    }),
    prisma.enrollment.findMany({
      where: {
        schoolId: args.schoolId,
        status: "ACTIVE",
        academicYear: { status: "ACTIVE" },
        ...(args.allowedClassGroupIds ? { classGroupId: { in: [...args.allowedClassGroupIds] } } : {}),
        ...(args.targetClassGroupId ? { classGroupId: args.targetClassGroupId } : {}),
      },
      include: {
        student: { select: { id: true, fullName: true } },
        classGroup: { include: { gradeLevel: { select: { phase: true } } } },
      },
    }),
  ]);

  if (enrollments.length === 0) return { scannedCount: 0, flaggedCount: 0 };

  const studentIds = enrollments.map((e) => e.studentId);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400_000);

  const [attendances, scores, behaviors, existingOpen] = await Promise.all([
    prisma.attendance.findMany({
      where: { schoolId: args.schoolId, studentId: { in: studentIds }, date: { gte: thirtyDaysAgo } },
      select: { studentId: true, status: true },
    }),
    prisma.assessmentScore.findMany({
      where: {
        studentId: { in: studentIds },
        assessment: {
          schoolId: args.schoolId,
          ...(activeTerm ? { termId: activeTerm.id } : {}),
        },
      },
      select: { studentId: true, score: true, qualitative: true },
    }),
    prisma.behaviorRecord.findMany({
      where: { schoolId: args.schoolId, studentId: { in: studentIds }, polarity: "NEEDS_ATTENTION", date: { gte: thirtyDaysAgo } },
      select: { studentId: true },
    }),
    prisma.aiInsight.findMany({
      where: { schoolId: args.schoolId, type: "EARLY_WARNING", studentId: { in: studentIds }, status: { in: ["OPEN", "ACKNOWLEDGED"] } },
      select: { id: true, studentId: true },
    }),
  ]);

  const attByStudent = groupByStudentId(attendances);
  const scoresByStudent = groupByStudentId(scores);
  const behByStudent = groupByStudentId(behaviors);
  const existingByStudent = new Map<string, string>();
  for (const row of existingOpen) {
    if (row.studentId) existingByStudent.set(row.studentId, row.id);
  }

  let flaggedCount = 0;
  let aiEnrichedCount = 0;
  const isPaud = isEarlyChildhoodScope(school.level, enrollments.at(0)?.classGroup.gradeLevel.phase);

  for (const enr of enrollments) {
    const stuAtt = attByStudent.get(enr.studentId) ?? [];
    const stuScores = scoresByStudent.get(enr.studentId) ?? [];
    const stuBeh = behByStudent.get(enr.studentId) ?? [];

    const evalRes = evaluateStudentRisk({
      isEarlyChildhood: isPaud,
      attendanceTotal: stuAtt.length,
      absentCount: stuAtt.filter((a) => a.status === "ABSENT").length,
      sickOrPermitCount: stuAtt.filter((a) => a.status === "SICK" || a.status === "PERMIT").length,
      totalAssessments: stuScores.length,
      bbCount: stuScores.filter((s) => s.qualitative === "BB").length,
      belowKktpCount: stuScores.filter((s) => s.score !== null && Number(s.score) < 70).length,
      behaviorAlertCount: stuBeh.length,
    });

    if (evalRes.severity === "LOW") continue;
    flaggedCount += 1;

    const didUseAi = await persistEvaluatedInsight({
      schoolId: args.schoolId,
      actorId: args.actorId,
      level: school.level,
      studentId: enr.studentId,
      studentName: enr.student.fullName,
      classGroupId: enr.classGroupId,
      className: enr.classGroup.name,
      evalRes,
      existingId: existingByStudent.get(enr.studentId),
      allowAiEnrich: evalRes.severity === "HIGH" && aiEnrichedCount < 5,
    });
    if (didUseAi) aiEnrichedCount += 1;
  }

  await recordAuditLog({
    schoolId: args.schoolId,
    actorId: args.actorId,
    action: "SCAN_EWS_INSIGHTS",
    entityType: "School",
    entityId: args.schoolId,
    after: { scannedCount: enrollments.length, flaggedCount },
  });

  return { scannedCount: enrollments.length, flaggedCount };
}
