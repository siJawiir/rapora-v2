import { z } from "zod";
import type { AnnouncementTarget } from "@/features/messages/types/message.types";
import { generateStructuredAi } from "@/server/ai/gateway";
import { prisma } from "@/server/db/prisma";

const draftOutputSchema = z.object({
  title: z.string(),
  body: z.string(),
});

export async function resolveAnnouncementRecipientUserIds(args: {
  schoolId: string;
  target: AnnouncementTarget;
  classGroupId?: string;
}): Promise<string[]> {
  if (args.target === "CLASS_GROUP" && args.classGroupId) {
    const cg = await prisma.classGroup.findFirst({
      where: { id: args.classGroupId, schoolId: args.schoolId },
      include: {
        homeroomStaff: { select: { userId: true } },
        enrollments: {
          where: { status: "ACTIVE" },
          include: {
            student: {
              select: {
                userId: true,
                guardians: { include: { guardian: { select: { userId: true } } } },
              },
            },
          },
        },
      },
    });
    if (!cg) return [];
    const ids: string[] = [];
    if (cg.homeroomStaff?.userId) ids.push(cg.homeroomStaff.userId);
    for (const enr of cg.enrollments) {
      if (enr.student.userId) ids.push(enr.student.userId);
      for (const sg of enr.student.guardians) {
        if (sg.guardian.userId) ids.push(sg.guardian.userId);
      }
    }
    return ids;
  }

  const memberships = await prisma.membership.findMany({
    where: { schoolId: args.schoolId, status: "ACTIVE" },
    include: { role: { select: { key: true, baseRoleKey: true } } },
  });

  return memberships
    .filter((m) => {
      const roleKey = m.role.baseRoleKey ?? m.role.key;
      const isPortal = roleKey === "GUARDIAN" || roleKey === "STUDENT";
      if (args.target === "GUARDIANS") return isPortal;
      if (args.target === "STAFF") return !isPortal;
      return true;
    })
    .map((m) => m.userId);
}

export async function draftAnnouncementWithAi(args: {
  schoolId: string;
  userId: string;
  topic: string;
  target: AnnouncementTarget;
  classGroupName?: string;
}): Promise<{ title: string; body: string; usedAi: boolean }> {
  let audienceDesc = "orang tua/wali murid dan siswa";
  if (args.classGroupName) {
    audienceDesc = `orang tua/wali kelas ${args.classGroupName}`;
  } else if (args.target === "STAFF") {
    audienceDesc = "guru dan staf sekolah";
  }

  const fallback = {
    title: `Informasi Penting: ${args.topic.slice(0, 60)}`,
    body: `Assalamu'alaikum / Salam hangat Bapak/Ibu ${audienceDesc},\n\nMelalui informasi ini kami sampaikan terkait:\n${args.topic}\n\nMohon perhatian dan kerja samanya. Terima kasih.`,
    usedAi: false,
  };

  if (!process.env.DEEPSEEK_API_KEY) {
    return fallback;
  }

  try {
    const aiRes = await generateStructuredAi({
      system:
        "Anda adalah admin komunikasi sekolah di Indonesia. Susun judul singkat dan isi pengumuman yang sopan, hangat, jelas, dan siap dikirim tanpa format markdown.",
      prompt: `Buatkan pengumuman untuk ${audienceDesc} berdasarkan poin berikut: "${args.topic}"`,
      schema: draftOutputSchema,
    });

    await prisma.aiGeneration.create({
      data: {
        schoolId: args.schoolId,
        userId: args.userId,
        feature: "HOMEROOM_NOTE",
        provider: aiRes.provider,
        model: aiRes.modelId,
        promptVersion: 1,
        input: { kind: "ANNOUNCEMENT_DRAFT", target: args.target },
        output: aiRes.output.title,
        tokensIn: aiRes.tokensIn,
        tokensOut: aiRes.tokensOut,
        latencyMs: aiRes.latencyMs,
        outcome: "PENDING",
        entityType: "Announcement",
      },
    });

    return {
      title: aiRes.output.title,
      body: aiRes.output.body,
      usedAi: true,
    };
  } catch {
    return fallback;
  }
}
