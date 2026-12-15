import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db/prisma";
import { uploadPrivateFile } from "@/server/storage/r2";

export const runtime = "nodejs";

const MAX_SPMB_FILE_BYTES = 5 * 1024 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_UPLOADS = 25;

const ipUploadBuckets = new Map<string, { count: number; resetAt: number }>();

const ALLOWED_MIME_MAP = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/jpg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["application/pdf", "pdf"],
]);

const periodIdSchema = z.uuid();

function checkIpRateLimit(ip: string): boolean {
  const now = Date.now();
  const current = ipUploadBuckets.get(ip);
  if (!current || current.resetAt <= now) {
    ipUploadBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (current.count >= RATE_MAX_UPLOADS) {
    return false;
  }
  current.count += 1;
  return true;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",").at(0)?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() ?? "unknown";
}

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request): Promise<NextResponse> {
  const ip = getClientIp(request);
  if (!checkIpRateLimit(ip)) {
    return jsonError(
      "Terlalu banyak unggahan dari perangkat ini. Silakan coba beberapa menit lagi.",
      429
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Format unggahan berkas tidak valid.", 400);
  }

  const periodIdRaw = formData.get("periodId");
  const periodId = typeof periodIdRaw === "string" ? periodIdRaw : "";
  if (!periodIdSchema.safeParse(periodId).success) {
    return jsonError("Periode pendaftaran tidak valid.", 400);
  }

  const resolvedPeriod = await prisma.admissionPeriod.findFirst({
    where: { id: periodId, status: { in: ["OPEN", "CLOSED", "SELECTION"] } },
    select: { id: true, schoolId: true },
  });
  if (!resolvedPeriod) {
    return jsonError("Periode pendaftaran tidak ditemukan atau sudah berakhir.", 404);
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File)) {
    return jsonError("Silakan pilih berkas foto atau PDF terlebih dahulu.", 400);
  }

  const ext = ALLOWED_MIME_MAP.get(fileEntry.type);
  if (!ext) {
    return jsonError("Format berkas harus JPG, PNG, WebP, atau PDF.", 400);
  }

  if (fileEntry.size <= 0 || fileEntry.size > MAX_SPMB_FILE_BYTES) {
    return jsonError("Ukuran berkas harus maksimal 5 MB.", 400);
  }

  const buffer = Buffer.from(await fileEntry.arrayBuffer());
  const key = `schools/${resolvedPeriod.schoolId}/spmb/${resolvedPeriod.id}/${randomUUID()}.${ext}`;
  const stored = await uploadPrivateFile({
    key,
    body: buffer,
    contentType: fileEntry.type,
  });

  const fileRecord = await prisma.fileObject.create({
    data: {
      schoolId: resolvedPeriod.schoolId,
      bucket: stored.bucket,
      key: stored.key,
      filename: fileEntry.name || `dokumen-spmb.${ext}`,
      mime: fileEntry.type,
      size: buffer.byteLength,
      visibility: "PRIVATE",
      entityType: "AdmissionDocument",
      entityId: resolvedPeriod.id,
    },
    select: {
      id: true,
      filename: true,
      mime: true,
      size: true,
    },
  });

  return NextResponse.json(fileRecord, { status: 201 });
}
