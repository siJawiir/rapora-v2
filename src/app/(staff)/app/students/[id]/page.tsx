import { ArrowLeft, School } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { StudentGuardiansCard } from "@/features/students/components/student-guardians-card";
import { getStudentDetail } from "@/features/students/repositories/student.repository";
import { formatIndonesianDate } from "@/lib/utils";
import { requirePagePermission } from "@/server/authz/guards";
import { PERMISSIONS } from "@/server/authz/permissions";

export const dynamic = "force-dynamic";

const RELIGION_LABELS: Record<string, string> = {
  ISLAM: "Islam",
  KRISTEN: "Kristen",
  KATOLIK: "Katolik",
  HINDU: "Hindu",
  BUDDHA: "Buddha",
  KONGHUCU: "Konghucu",
  KEPERCAYAAN: "Kepercayaan",
};

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await requirePagePermission([
    PERMISSIONS.STUDENT_READ,
    PERMISSIONS.STUDENT_MANAGE,
  ]);

  const { id } = await params;
  const student = await getStudentDetail(ctx.schoolId, id);
  if (!student) notFound();

  const religionLabel = student.religion
    ? (RELIGION_LABELS[student.religion] ?? student.religion)
    : "-";

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title={student.fullName}
        description={`NIS: ${student.nis ?? "-"} · NISN: ${student.nisn ?? "-"} · NIK: ${student.maskedNik}`}
        badge={<StatusBadge status={student.status} />}
        action={
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg"
            render={<Link href="/app/students" />}
          >
            <ArrowLeft className="size-4" />
            <span>Daftar Siswa</span>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
              Biodata Siswa
            </h2>
          </div>
          <dl className="grid grid-cols-[120px_1fr] px-5 py-1 text-sm">
            <dt className="border-b border-border py-2.5 text-xs font-medium text-muted-foreground">
              Nama Panggilan
            </dt>
            <dd className="border-b border-border py-2.5 font-medium text-foreground">
              {student.nickname ?? "-"}
            </dd>

            <dt className="border-b border-border py-2.5 text-xs font-medium text-muted-foreground">
              Jenis Kelamin
            </dt>
            <dd className="border-b border-border py-2.5 font-medium text-foreground">
              {student.gender === "L" ? "Laki-laki" : "Perempuan"}
            </dd>

            <dt className="border-b border-border py-2.5 text-xs font-medium text-muted-foreground">
              TTL
            </dt>
            <dd className="border-b border-border py-2.5 font-medium text-foreground">
              {student.birthPlace ?? "-"},{" "}
              {formatIndonesianDate(student.birthDate)}
            </dd>

            <dt className="border-b border-border py-2.5 text-xs font-medium text-muted-foreground">
              Agama
            </dt>
            <dd className="border-b border-border py-2.5 font-medium text-foreground">
              {religionLabel}
            </dd>

            <dt className="py-2.5 text-xs font-medium text-muted-foreground">
              Alamat
            </dt>
            <dd className="py-2.5 font-medium text-foreground">
              {student.address ?? "-"}
            </dd>
          </dl>
        </div>

        <StudentGuardiansCard
          studentId={student.id}
          studentName={student.fullName}
          schoolName={ctx.school.name}
          guardians={student.guardians}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border px-5 py-4">
          <School className="size-4 text-muted-foreground" />
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Riwayat Rombel
          </h2>
        </div>

        <div className="divide-y divide-border">
          {student.enrollments.length === 0 ? (
            <p className="px-5 py-4 text-sm text-muted-foreground">
              Siswa ini belum ditempatkan di rombel mana pun.
            </p>
          ) : (
            student.enrollments.map((en) => (
              <Link
                key={en.id}
                href={`/app/classes/${en.classGroup.id}`}
                className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-0.5 px-5 py-3.5 transition-colors hover:bg-muted/40"
              >
                <span className="truncate text-sm font-medium text-foreground">
                  {en.classGroup.name} · {en.classGroup.gradeLevel.name} (Fase{" "}
                  {en.classGroup.gradeLevel.phase})
                </span>
                <StatusBadge
                  status={en.status}
                  className="row-span-2 self-center justify-self-end"
                />
                <span className="text-xs text-muted-foreground">
                  Tahun Ajaran {en.academicYear.name}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
