import type { StaffTableRow } from "@/features/staff/schemas/staff.schemas";
import { resolveNikPreview } from "@/lib/nik-mask";
import { decryptSensitive } from "@/server/crypto/encryption";
import { prisma } from "@/server/db/prisma";

function safeMaskNik(
  nikMasked: string | null,
  encrypted: string | null
): string {
  return resolveNikPreview(nikMasked, encrypted, decryptSensitive) ?? "-";
}

export async function getStaffList(schoolId: string): Promise<StaffTableRow[]> {
  const rows = await prisma.staff.findMany({
    where: { schoolId, deletedAt: null },
    include: {
      user: { select: { id: true, email: true } },
      _count: {
        select: {
          homeroomClasses: true,
          teachingAssignments: true,
        },
      },
    },
    orderBy: [{ status: "asc" }, { fullName: "asc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    fullName: row.fullName,
    frontTitle: row.frontTitle,
    backTitle: row.backTitle,
    nip: row.nip,
    nuptk: row.nuptk,
    maskedNik: safeMaskNik(row.nikMasked, row.nikEncrypted),
    gender: row.gender,
    phone: row.phone,
    email: row.email,
    position: row.position,
    employmentStatus: row.employmentStatus,
    lastEducation: row.lastEducation,
    status: row.status,
    hasAccount: Boolean(row.userId),
    homeroomCount: row._count.homeroomClasses,
    assignmentCount: row._count.teachingAssignments,
  }));
}
