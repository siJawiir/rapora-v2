import { ArrowLeft, School } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PortalPageHeader } from "@/components/portal/portal-page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { StudentGuardiansCard } from "@/features/students/components/student-guardians-card";
import { getStudentDetail } from "@/features/students/repositories/student.repository";
import { formatIndonesianDate } from "@/lib/utils";
import { getServerAuthContext } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.JSX.Element> {
  const ctx = await getServerAuthContext();
  if (!ctx) redirect("/login");

  const { id } = await params;
  const student = await getStudentDetail(ctx.schoolId, id);
  if (!student) notFound();

  return (
    <div className="space-y-6">
      <PortalPageHeader
        title={student.fullName}
        description={`NIS: ${student.nis ?? "-"} · NISN: ${student.nisn ?? "-"} · NIK: ${student.maskedNik}`}
        badge={
          <StatusBadge
            status={student.status === "ACTIVE" ? "active" : "inactive"}
            label={student.status}
          />
        }
        action={
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/app/students" />}
          >
            <ArrowLeft className="size-4" />
            <span>Daftar Siswa</span>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Biodata Siswa</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Nama Panggilan</span>
              <span className="font-medium">{student.nickname ?? "-"}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Jenis Kelamin</span>
              <span className="font-medium">
                {student.gender === "L" ? "Laki-laki" : "Perempuan"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">TTL</span>
              <span className="font-medium">
                {student.birthPlace ?? "-"},{" "}
                {formatIndonesianDate(student.birthDate)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Agama</span>
              <span className="font-medium">{student.religion ?? "-"}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Alamat</span>
              <span className="text-right font-medium">
                {student.address ?? "-"}
              </span>
            </div>
          </CardContent>
        </Card>

        <StudentGuardiansCard
          studentId={student.id}
          studentName={student.fullName}
          schoolName={ctx.school.name}
          guardians={student.guardians}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <School className="size-4 text-primary" />
            <span>Riwayat Rombel</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {student.enrollments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Siswa ini belum ditempatkan di rombel mana pun.
            </p>
          ) : (
            student.enrollments.map((en) => (
              <Link
                key={en.id}
                href={`/app/classes/${en.classGroup.id}`}
                className="flex items-center justify-between rounded-xl border border-border/70 p-3 text-sm transition-colors hover:bg-muted/50"
              >
                <div>
                  <p className="font-semibold">
                    {en.classGroup.name} · {en.classGroup.gradeLevel.name} (Fase{" "}
                    {en.classGroup.gradeLevel.phase})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Tahun Ajaran {en.academicYear.name}
                  </p>
                </div>
                <StatusBadge
                  status={en.status === "ACTIVE" ? "active" : "inactive"}
                  label={en.status}
                />
              </Link>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
