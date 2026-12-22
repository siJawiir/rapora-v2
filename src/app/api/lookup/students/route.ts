import { NextResponse } from "next/server";
import type { Prisma, StudentStatus } from "@/generated/prisma/client";
import { getServerAuthContext } from "@/server/auth/session";
import { hasPermission, PERMISSIONS } from "@/server/authz/permissions";
import { prisma } from "@/server/db/prisma";

export const runtime = "nodejs";

const ALLOWED_STATUSES = new Set<string>([
  "ACTIVE",
  "ON_LEAVE",
  "GRADUATED",
  "TRANSFERRED_OUT",
  "DROPPED_OUT",
  "DECEASED",
]);

export async function GET(request: Request): Promise<NextResponse> {
  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  const canLookup =
    hasPermission(ctx, PERMISSIONS.STUDENT_READ) ||
    hasPermission(ctx, PERMISSIONS.STUDENT_MANAGE) ||
    hasPermission(ctx, PERMISSIONS.USERS_MANAGE) ||
    hasPermission(ctx, PERMISSIONS.CLASS_MANAGE);
  if (!canLookup) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const rawLimit = Number.parseInt(searchParams.get("limit") ?? "25", 10);
  const limit = Number.isNaN(rawLimit) ? 25 : Math.min(40, Math.max(1, rawLimit));
  const unlinkedOnly = searchParams.get("unlinkedOnly") === "true";
  const statusParam = (searchParams.get("status") ?? "ACTIVE").toUpperCase();

  const where: Prisma.StudentWhereInput = {
    schoolId: ctx.schoolId,
    deletedAt: null,
  };

  if (unlinkedOnly) {
    where.userId = null;
  }
  if (statusParam !== "ALL" && ALLOWED_STATUSES.has(statusParam)) {
    where.status = statusParam as StudentStatus;
  }
  if (q.length > 0) {
    where.OR = [
      { fullName: { contains: q, mode: "insensitive" } },
      { nis: { contains: q, mode: "insensitive" } },
      { nisn: { contains: q, mode: "insensitive" } },
    ];
  }

  const rows = await prisma.student.findMany({
    where,
    select: {
      id: true,
      fullName: true,
      nis: true,
      nisn: true,
      status: true,
      userId: true,
    },
    orderBy: { fullName: "asc" },
    take: limit,
  });

  return NextResponse.json(
    {
      items: rows.map((row) => ({
        id: row.id,
        fullName: row.fullName,
        nis: row.nis,
        nisn: row.nisn,
        status: row.status,
        hasAccount: Boolean(row.userId),
      })),
    },
    {
      headers: {
        "Cache-Control": "private, max-age=15",
      },
    }
  );
}
