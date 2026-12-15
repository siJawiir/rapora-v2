"use client";

import { CheckCircle2, Clock, GraduationCap, Users } from "lucide-react";
import { StatsCard } from "@/components/shared/stats-card";

interface AdmissionsStatsGridProps {
  totalApplicants: number;
  pendingVerifyCount: number;
  verifiedCount: number;
  acceptedOrEnrolledCount: number;
  capacity: number;
}

export function AdmissionsStatsGrid({
  totalApplicants,
  pendingVerifyCount,
  verifiedCount,
  acceptedOrEnrolledCount,
  capacity,
}: AdmissionsStatsGridProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
      <StatsCard
        label="Total Pendaftar"
        value={totalApplicants}
        hint={capacity > 0 ? `Daya tampung ${capacity} kursi` : "Periode terpilih"}
        icon={Users}
        className="p-3.5 sm:p-4"
      />
      <StatsCard
        label="Antrean Verifikasi"
        value={pendingVerifyCount}
        hint="Menunggu cek berkas"
        icon={Clock}
        className="p-3.5 sm:p-4"
      />
      <StatsCard
        label="Lolos Verifikasi"
        value={verifiedCount}
        hint="Siap ikut seleksi jalur"
        icon={CheckCircle2}
        className="p-3.5 sm:p-4"
      />
      <StatsCard
        label="Diterima / Siswa"
        value={acceptedOrEnrolledCount}
        hint="Siap & sudah konversi"
        icon={GraduationCap}
        className="p-3.5 sm:p-4"
      />
    </div>
  );
}
