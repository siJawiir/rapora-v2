import {
  CalendarCheck2,
  FileText,
  HeartHandshake,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EmptyState } from "@/components/feedback/empty-state";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PortalAttendanceView } from "@/features/portal/components/portal-attendance-view";
import { PortalHabitsView } from "@/features/portal/components/portal-habits-view";
import { PortalMessagesView } from "@/features/portal/components/portal-messages-view";
import { PortalReportCardsView } from "@/features/portal/components/portal-report-cards-view";
import { PortalStudentSwitcher } from "@/features/portal/components/portal-student-switcher";
import { getPortalReportCardsData } from "@/features/portal/repositories/portal-reports.repository";
import {
  getPortalAccessibleStudents,
  getPortalAttendanceData,
  getPortalHabitsData,
  getPortalMessagesData,
} from "@/features/portal/repositories/portal.repository";
import { getLocalTodayKey } from "@/features/portal/utils/habit-helpers";
import { getServerAuthContext } from "@/server/auth/session";
import { getActivePeriodContext } from "@/server/context/active-period";

export const dynamic = "force-dynamic";

const PORTAL_SECTIONS = {
  "report-cards": {
    title: "Rapor Digital Anak",
    icon: FileText,
    description:
      "Lihat rapor resmi terbit, verifikasi keaslian QR, penjelasan AI untuk orang tua, serta tanda terima.",
  },
  attendance: {
    title: "Kehadiran & Izin Online",
    icon: CalendarCheck2,
    description:
      "Pantau absensi harian anak dan ajukan izin sakit/izin secara daring langsung ke wali kelas.",
  },
  habits: {
    title: "Jurnal 7 Kebiasaan Anak Indonesia Hebat",
    icon: Sparkles,
    description:
      "Catat kebiasaan baik harian anak di rumah yang terhubung dengan laporan kokurikuler.",
  },
  messages: {
    title: "Pesan dengan Wali Kelas",
    icon: MessageCircle,
    description:
      "Komunikasi dua arah yang rapi dan tercatat antara orang tua dan wali kelas.",
  },
} as const;

type PortalSectionKey = keyof typeof PORTAL_SECTIONS;

export default async function PortalSectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ studentId?: string; date?: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await getServerAuthContext();
  if (!ctx) redirect("/login");

  const { section } = await params;
  if (!(section in PORTAL_SECTIONS)) notFound();

  const query = await searchParams;
  const meta = PORTAL_SECTIONS[section as PortalSectionKey];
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
          title={meta.title}
          description={meta.description}
          badge={<Badge variant="default">Portal Monitoring</Badge>}
        />
        <EmptyState
          icon={<HeartHandshake className="size-6" />}
          title="Belum ada data siswa yang tertaut"
          description="Minta Admin Sekolah menautkan akun Anda dengan profil siswa agar modul ini menampilkan data anak Anda."
          action={<Button render={<Link href="/portal" />}>Kembali</Button>}
        />
      </div>
    );
  }

  const key = section as PortalSectionKey;

  return (
    <div className="space-y-5">
      <PortalPageHeader
        title={meta.title}
        description={meta.description}
        badge={<Badge variant="default">Portal Monitoring</Badge>}
      />

      <PortalStudentSwitcher students={students} activeStudent={activeStudent} />

      {key === "report-cards" && (
        <PortalReportCardsView
          cards={await getPortalReportCardsData({
            schoolId: ctx.schoolId,
            studentId: activeStudent.id,
            guardianId: ctx.guardianId,
          })}
          isGuardian={Boolean(ctx.guardianId)}
        />
      )}

      {key === "attendance" && (
        <PortalAttendanceView
          studentId={activeStudent.id}
          studentName={activeStudent.fullName}
          data={await getPortalAttendanceData({
            schoolId: ctx.schoolId,
            studentId: activeStudent.id,
          })}
        />
      )}

      {key === "habits" && (
        <PortalHabitsView
          studentId={activeStudent.id}
          data={await getPortalHabitsData({
            schoolId: ctx.schoolId,
            studentId: activeStudent.id,
            dateKey:
              query.date && /^\d{4}-\d{2}-\d{2}$/.test(query.date)
                ? query.date
                : getLocalTodayKey(),
          })}
        />
      )}

      {key === "messages" && (
        <PortalMessagesView
          currentUserId={ctx.userId}
          studentId={activeStudent.id}
          homeroomStaffName={activeStudent.homeroomStaffName}
          threads={await getPortalMessagesData({
            schoolId: ctx.schoolId,
            userId: ctx.userId,
            studentId: activeStudent.id,
          })}
        />
      )}
    </div>
  );
}
