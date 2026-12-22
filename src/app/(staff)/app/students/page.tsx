import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { hasAnyPermission } from "@/config/navigation";
import { StudentsTable } from "@/features/students/components/students-table";
import {
  getStudentsPaginated,
  type StudentStatusFilter,
} from "@/features/students/repositories/student.repository";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

const ALLOWED_STATUS_FILTERS = new Set<StudentStatusFilter>([
  "ALL",
  "ACTIVE",
  "GRADUATED",
  "TRANSFERRED_OUT",
]);

function parseStatusFilter(raw?: string): StudentStatusFilter {
  const upper = (raw ?? "ALL").toUpperCase() as StudentStatusFilter;
  return ALLOWED_STATUS_FILTERS.has(upper) ? upper : "ALL";
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(raw ?? "", 10);
  if (Number.isNaN(parsed) || parsed < 1) return fallback;
  return parsed;
}

interface StudentsPageProps {
  searchParams: Promise<{
    q?: string;
    status?: string;
    page?: string;
    pageSize?: string;
  }>;
}

export default async function StudentsPage({
  searchParams,
}: StudentsPageProps): Promise<React.JSX.Element> {
  const [ctx, params] = await Promise.all([
    requirePagePermission([
      PERMISSIONS.STUDENT_READ,
      PERMISSIONS.STUDENT_MANAGE,
    ]),
    searchParams,
  ]);

  const canManage = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.STUDENT_MANAGE,
  ]);
  const canManageUsers = hasAnyPermission(ctx.permissions, [
    PERMISSIONS.USERS_MANAGE,
  ]);

  const periodCtx = await getActivePeriodContext(ctx.schoolId);
  const result = await getStudentsPaginated({
    schoolId: ctx.schoolId,
    activeAcademicYearId: periodCtx.activeAcademicYear?.id,
    search: params.q,
    status: parseStatusFilter(params.status),
    page: parsePositiveInt(params.page, 1),
    pageSize: parsePositiveInt(params.pageSize, 15),
  });

  const description = canManage
    ? "Kelola biodata siswa, relasi multi-wali (ayah/ibu/wali & kakak-adik), serta penempatan kelas."
    : "Lihat biodata siswa, kontak wali murid, dan riwayat rombel. Perubahan data induk dilakukan oleh Admin Sekolah atau Tata Usaha.";

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title="Data Siswa & Wali Murid"
        description={description}
        badge={
          <Badge variant="default">{result.statusCounts.ALL} Siswa</Badge>
        }
      />

      <StudentsTable
        rows={result.rows}
        totalItems={result.totalItems}
        totalPages={result.totalPages}
        page={result.page}
        pageSize={result.pageSize}
        statusCounts={result.statusCounts}
        canManage={canManage}
        canManageUsers={canManageUsers}
      />
    </div>
  );
}
