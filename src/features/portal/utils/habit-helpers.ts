export type HabitCode =
  | "WAKE_EARLY"
  | "WORSHIP"
  | "EXERCISE"
  | "HEALTHY_EATING"
  | "LOVE_LEARNING"
  | "SOCIALIZING"
  | "SLEEP_EARLY";

export interface HabitCatalogItem {
  code: HabitCode;
  label: string;
  description: string;
}

export const SEVEN_HABITS_CATALOG: readonly HabitCatalogItem[] = [
  { code: "WAKE_EARLY", label: "Bangun Pagi", description: "Bangun tepat waktu dengan segar sebelum Subuh/pagi." },
  { code: "WORSHIP", label: "Beribadah", description: "Melaksanakan ibadah harian sesuai agama & keyakinan." },
  { code: "EXERCISE", label: "Berolahraga", description: "Bergerak aktif atau berolahraga minimal 15–30 menit." },
  { code: "HEALTHY_EATING", label: "Makan Sehat & Bergizi", description: "Mengonsumsi makanan seimbang dan cukup air putih." },
  { code: "LOVE_LEARNING", label: "Gemar Belajar", description: "Membaca buku, mengulang materi, atau berlatih mandiri." },
  { code: "SOCIALIZING", label: "Bermasyarakat", description: "Membantu keluarga, teman, atau berinteraksi sopan." },
  { code: "SLEEP_EARLY", label: "Tidur Cepat", description: "Beristirahat cukup di malam hari sebelum larut." },
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function getLocalTodayKey(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

export function parseDateKeyUtc(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function getLastNDaysKeys(endDateKey: string, count: number): string[] {
  const end = parseDateKeyUtc(endDateKey);
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const dt = new Date(end.getTime());
    dt.setUTCDate(dt.getUTCDate() - i);
    result.push(
      `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`
    );
  }
  return result;
}

export function computeHabitWeeklySummary(
  logs: readonly { date: string; done: boolean }[],
  recentDateKeys: readonly string[]
): {
  completedChecks: number;
  possibleChecks: number;
  percent: number;
  activeDays: number;
} {
  const keySet = new Set(recentDateKeys);
  const doneLogs = logs.filter((l) => l.done && keySet.has(l.date));
  const completedChecks = doneLogs.length;
  const possibleChecks = recentDateKeys.length * SEVEN_HABITS_CATALOG.length;
  const percent =
    possibleChecks > 0 ? Math.round((completedChecks / possibleChecks) * 100) : 0;
  const activeDays = new Set(doneLogs.map((l) => l.date)).size;
  return { completedChecks, possibleChecks, percent, activeDays };
}

export function computePortalAttendanceStats(
  rows: readonly { status: string }[]
): {
  present: number;
  sick: number;
  permit: number;
  absent: number;
  late: number;
  total: number;
  rate: number | null;
} {
  let present = 0;
  let sick = 0;
  let permit = 0;
  let absent = 0;
  let late = 0;
  let effective = 0;

  for (const row of rows) {
    if (row.status === "PRESENT") {
      present++;
      effective++;
    } else if (row.status === "SICK") {
      sick++;
    } else if (row.status === "PERMIT") {
      permit++;
    } else if (row.status === "ABSENT") {
      absent++;
    } else if (row.status === "LATE") {
      late++;
      effective++;
    } else {
      effective++;
    }
  }

  const total = rows.length;
  const rate = total > 0 ? Math.round((effective / total) * 100) : null;
  return { present, sick, permit, absent, late, total, rate };
}
