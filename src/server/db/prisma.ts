import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { PrismaClient, type Prisma } from "@/generated/prisma/client";
import { logServerError } from "@/lib/logger";

const LEGACY_SSL_MODES = new Set(["prefer", "require", "verify-ca"]);

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: pg.Pool | undefined;
};

function normalizeDatabaseUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) {
    return rawUrl;
  }

  try {
    const parsed = new URL(rawUrl);
    const sslMode = parsed.searchParams.get("sslmode");

    if (
      !parsed.searchParams.has("uselibpqcompat") &&
      sslMode !== null &&
      LEGACY_SSL_MODES.has(sslMode)
    ) {
      parsed.searchParams.set("sslmode", "verify-full");
      return parsed.toString();
    }

    return rawUrl;
  } catch {
    return rawUrl;
  }
}

function createPrismaClient(): PrismaClient {
  const connectionString = normalizeDatabaseUrl(process.env.DATABASE_URL);
  const pool =
    globalForPrisma.pgPool ??
    new pg.Pool({
      connectionString,
      max: process.env.NODE_ENV === "production" ? 10 : 5,
      idleTimeoutMillis: 5_000,
      connectionTimeoutMillis: 10_000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 5_000,
      allowExitOnIdle: true,
    });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.pgPool = pool;
  }

  const adapter = new PrismaPg(pool, {
    onPoolError: (error: Error): void => {
      logServerError("pg.Pool", error);
    },
    onConnectionError: (error: Error): void => {
      logServerError("pg.Connection", error);
    },
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export async function recordAuditLog(args: {
  schoolId?: string | null;
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  ip?: string | null;
  userAgent?: string | null;
}): Promise<Prisma.AuditLogGetPayload<Record<string, never>>> {
  return prisma.auditLog.create({
    data: {
      schoolId: args.schoolId ?? null,
      actorId: args.actorId ?? null,
      action: args.action,
      entityType: args.entityType,
      entityId: args.entityId,
      before: args.before !== undefined ? (args.before as object) : undefined,
      after: args.after !== undefined ? (args.after as object) : undefined,
      ip: args.ip ?? null,
      userAgent: args.userAgent ?? null,
    },
  });
}
