import { HeartHandshake } from "lucide-react";
import { redirect } from "next/navigation";
import { EmptyState } from "@/components/feedback/empty-state";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { PortalHomeView } from "@/features/portal/components/portal-home-view";
import { PortalStudentSwitcher } from "@/features/portal/components/portal-student-switcher";
import {
  getPortalAccessibleStudents,
  getPortalOverviewData,
} from "@/features/portal/repositories/portal.repository";
import { getTodayDateKeyInTz } from "@/lib/date-tz";
import { getServerAuthContext } from "@/server/auth/session";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

export default async function PortalHomePage({
  searchParams,
}: {
  searchParams: Promise<{ studentId?: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await getServerAuthContext();
  if (!ctx) redirect("/login");

  const query = await searchParams;
  const periodCtx = await getActivePeriodContext(ctx.schoolId);
  const students = await getPortalAccessibleStudents({
    schoolId: ctx.schoolId,
    academicYearId: periodCtx.activeAcademicYear?.id,
    studentId: ctx.studentId,
    linkedStudentIds: ctx.linkedStudentIds ?? [],
  });

  const activeStudent =
    (query.studentId
      ? students.find((s) => s.id === query.studentId)
      : undefined) ??
    students.at(0) ??
    null;

  if (!activeStudent) {
    return (
      <div className="space-y-6">
        <PortalPageHeader
          title="Ringkasan Perkembangan"
          description="Pantau kehadiran, capaian belajar, jurnal kebiasaan, dan rapor resmi anak secara transparan."
          badge={<Badge variant="success">Portal Aktif</Badge>}
        />
        <EmptyState
          icon={<HeartHandshake className="size-6" />}
          title="Belum ada data siswa yang tertaut"
          description="Setelah Admin Sekolah menautkan akun Anda dengan profil siswa, seluruh perkembangan harian, izin online, dan rapor digital akan tampil otomatis di sini."
        />
      </div>
    );
  }

  const overview = await getPortalOverviewData({
    schoolId: ctx.schoolId,
    studentId: activeStudent.id,
    classGroupId: activeStudent.classGroupId,
    todayKey: getTodayDateKeyInTz(),
  });

  return (
    <div className="space-y-5">
      <PortalPageHeader
        title="Ringkasan Perkembangan"
        description="Pantau kehadiran, capaian belajar, 7 kebiasaan anak hebat, dan rapor resmi sekolah."
        badge={<Badge variant="success">Portal Aktif</Badge>}
      />

      <PortalStudentSwitcher students={students} activeStudent={activeStudent} />
      <PortalHomeView student={activeStudent} overview={overview} />
    </div>
  );
}
