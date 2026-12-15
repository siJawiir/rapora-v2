"use client";

import {
  ArrowRightLeft,
  CalendarClock,
  GraduationCap,
  TrendingUp,
} from "lucide-react";
import { StatsCard } from "@/components/shared/stats-card";

interface GraduationStatsGridProps {
  nonFinalClassesCount: number;
  finalStudentsCount: number;
  finalClassesCount: number;
  alumniCount: number;
  transfersCount: number;
}

export function GraduationStatsGrid({
  nonFinalClassesCount,
  finalStudentsCount,
  finalClassesCount,
  alumniCount,
  transfersCount,
}: GraduationStatsGridProps): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
      <StatsCard
        label="Rombel Non-Akhir"
        value={nonFinalClassesCount}
        hint="Siap diproses kenaikan"
        icon={TrendingUp}
        className="p-3.5 sm:p-4"
      />
      <StatsCard
        label="Kandidat Akhir"
        value={finalStudentsCount}
        hint={`${finalClassesCount} rombel tingkat akhir`}
        icon={GraduationCap}
        className="p-3.5 sm:p-4"
      />
      <StatsCard
        label="Alumni Tercatat"
        value={alumniCount}
        hint="Siswa lulus & tracer"
        icon={CalendarClock}
        className="p-3.5 sm:p-4"
      />
      <StatsCard
        label="Riwayat Mutasi"
        value={transfersCount}
        hint="Masuk & keluar siswa"
        icon={ArrowRightLeft}
        className="p-3.5 sm:p-4"
      />
    </div>
  );
}
