export type SpmdEducationLevel = "SD" | "MI" | "SMP" | "MTS" | "SMA" | "MA";

export interface TrackQuotaConfig {
  domicilePercent: number;
  affirmationPercent: number;
  achievementPercent: number;
  transferDutyPercent: number;
}

/**
 * Kuota minimal sesuai Permendikdasmen No. 3 Tahun 2025 untuk sekolah negeri.
 * SD/MI tidak memberlakukan jalur prestasi (0%).
 */
export const PERMENDIKDASMEN_3_2025_QUOTAS: Record<
  SpmdEducationLevel,
  TrackQuotaConfig
> = {
  SD: { domicilePercent: 75, affirmationPercent: 20, achievementPercent: 0, transferDutyPercent: 5 },
  MI: { domicilePercent: 75, affirmationPercent: 20, achievementPercent: 0, transferDutyPercent: 5 },
  SMP: { domicilePercent: 45, affirmationPercent: 20, achievementPercent: 30, transferDutyPercent: 5 },
  MTS: { domicilePercent: 45, affirmationPercent: 20, achievementPercent: 30, transferDutyPercent: 5 },
  SMA: { domicilePercent: 35, affirmationPercent: 30, achievementPercent: 30, transferDutyPercent: 5 },
  MA: { domicilePercent: 35, affirmationPercent: 30, achievementPercent: 30, transferDutyPercent: 5 },
};

/**
 * Menghitung jarak garis lurus (Haversine) dalam meter antara koordinat rumah pendaftar
 * dan koordinat satuan pendidikan untuk seleksi Jalur Domisili.
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6_371_000;
  const toRad = (deg: number): number => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Menghitung kuota kursi per jalur dari total daya tampung.
 * Jika jalur mutasi tidak terisi penuh, sisa kursi otomatis dialihkan ke jalur domisili.
 */
export function allocateTrackSeats(
  capacity: number,
  quota: TrackQuotaConfig,
  actualTransferApplicants?: number
): {
  domicile: number;
  affirmation: number;
  achievement: number;
  transferDuty: number;
} {
  let transferDuty = Math.floor((capacity * quota.transferDutyPercent) / 100);
  const affirmation = Math.floor((capacity * quota.affirmationPercent) / 100);
  const achievement = Math.floor((capacity * quota.achievementPercent) / 100);
  let domicile = capacity - transferDuty - affirmation - achievement;

  if (
    actualTransferApplicants !== undefined &&
    actualTransferApplicants < transferDuty
  ) {
    const leftover = transferDuty - actualTransferApplicants;
    transferDuty = actualTransferApplicants;
    domicile += leftover;
  }

  return { domicile, affirmation, achievement, transferDuty };
}
