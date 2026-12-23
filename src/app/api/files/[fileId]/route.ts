import { NextResponse } from "next/server";
import { z } from "zod";
import { canUserReadSubjectPhoto } from "@/lib/subject-photo-helpers";
import { getServerAuthContext } from "@/server/auth/session";
import { hasPermission, PERMISSIONS } from "@/server/authz/permissions";
import { prisma } from "@/server/db/prisma";
import { readPrivateFile } from "@/server/storage/r2";

export const runtime = "nodejs";

const fileIdSchema = z.uuid();

export async function GET(
  _request: Request,
  context: { params: Promise<{ fileId: string }> }
): Promise<NextResponse> {
  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 401 });
  }

  const { fileId } = await context.params;
  if (!fileIdSchema.safeParse(fileId).success) {
    return NextResponse.json({ error: "ID berkas tidak valid." }, { status: 400 });
  }

  const file = await prisma.fileObject.findFirst({
    where: { id: fileId, schoolId: ctx.schoolId },
    include: {
      subjectDocumentationPhotos: {
        select: {
          id: true,
          schoolId: true,
          studentId: true,
          showInReport: true,
        },
      },
    },
  });
  if (!file) {
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
  }

  if (file.visibility === "PUBLIC" || file.entityType === "SchoolLogo") {
    // Allowed for any authenticated member of the same school (e.g. printable report card header logo).
  } else if (file.subjectDocumentationPhotos.length > 0) {
    const allowed = file.subjectDocumentationPhotos.some((photo) =>
      canUserReadSubjectPhoto(ctx, photo)
    );
    if (!allowed) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }
  } else {
    const admissionDoc = await prisma.admissionDocument.findFirst({
      where: { fileId: file.id },
      select: { id: true },
    });
    if (admissionDoc) {
      const canReadAdmission =
        hasPermission(ctx, PERMISSIONS.ADMISSION_MANAGE) ||
        hasPermission(ctx, PERMISSIONS.ADMISSION_VERIFY);
      if (!canReadAdmission) {
        return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      }
    } else {
      const isPortalOnly =
        ctx.roleKeys.length > 0 &&
        ctx.roleKeys.every((key) => key === "GUARDIAN" || key === "STUDENT");
      if (isPortalOnly) {
        return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
      }
    }
  }

  try {
    const result = await readPrivateFile({
      bucket: file.bucket,
      key: file.key,
    });
    if (result.kind === "redirect") {
      return NextResponse.redirect(result.url, {
        status: 302,
        headers: {
          "Cache-Control": "private, max-age=240",
        },
      });
    }
    return new NextResponse(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        "Content-Type": file.mime,
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json(
        { error: "Berkas fisik tidak ditemukan." },
        { status: 404 }
      );
    }
    throw error;
  }
}
