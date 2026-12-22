import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerAuthContext } from "@/server/auth/session";
import { prisma } from "@/server/db/prisma";

export const runtime = "nodejs";

const patchSchema = z.object({
  notificationId: z.uuid().optional(),
  markAll: z.boolean().optional(),
});

export async function GET(): Promise<NextResponse> {
  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  const [unreadCount, items] = await Promise.all([
    prisma.notification.count({
      where: { schoolId: ctx.schoolId, userId: ctx.userId, readAt: null },
    }),
    prisma.notification.findMany({
      where: { schoolId: ctx.schoolId, userId: ctx.userId },
      orderBy: { createdAt: "desc" },
      take: 25,
      select: {
        id: true,
        type: true,
        title: true,
        body: true,
        link: true,
        readAt: true,
        createdAt: true,
      },
    }),
  ]);

  return NextResponse.json({
    unreadCount,
    items: items.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      body: n.body,
      link: n.link,
      isRead: n.readAt !== null,
      createdAt: n.createdAt.toISOString(),
    })),
  });
}

export async function PATCH(request: Request): Promise<NextResponse> {
  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format payload tidak valid." }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });
  }

  const now = new Date();
  if (parsed.data.markAll) {
    await prisma.notification.updateMany({
      where: { schoolId: ctx.schoolId, userId: ctx.userId, readAt: null },
      data: { readAt: now },
    });
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.notificationId) {
    await prisma.notification.updateMany({
      where: {
        id: parsed.data.notificationId,
        schoolId: ctx.schoolId,
        userId: ctx.userId,
        readAt: null,
      },
      data: { readAt: now },
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Tidak ada aksi yang dipilih." }, { status: 400 });
}
