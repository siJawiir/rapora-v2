const EARLY_CHILDHOOD_LEVELS = new Set([
  "PAUD_TPA",
  "PAUD_KB",
  "PAUD_TK",
  "RA",
]);

const INDONESIAN_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export const PAUD_PREDICATE_LABELS: Record<
  string,
  { label: string; badgeClass: string }
> = {
  BB: {
    label: "BB · Belum Berkembang",
    badgeClass: "border-amber-300 bg-amber-100 text-amber-900",
  },
  MB: {
    label: "MB · Mulai Berkembang",
    badgeClass: "border-sky-300 bg-sky-100 text-sky-900",
  },
  BSH: {
    label: "BSH · Berkembang Sesuai Harapan",
    badgeClass: "border-emerald-300 bg-emerald-100 text-emerald-900",
  },
  BSB: {
    label: "BSB · Berkembang Sangat Baik",
    badgeClass: "border-violet-300 bg-violet-100 text-violet-900",
  },
};

export function isEarlyChildhoodLevel(
  level: string,
  phase?: string | null
): boolean {
  return EARLY_CHILDHOOD_LEVELS.has(level) || phase === "FONDASI";
}

export function formatIndonesianDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return isoDate;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = INDONESIAN_MONTHS.at(monthIdx);
  if (!monthName || day < 1 || day > 31) return isoDate;
  return `${day} ${monthName} ${year}`;
}

export function formatBirthPlaceDate(
  place: string | null | undefined,
  isoDate: string | null | undefined
): string {
  const formattedDate = isoDate ? formatIndonesianDate(isoDate) : "";
  const cleanPlace = place?.trim() ?? "";
  if (cleanPlace && formattedDate && formattedDate !== "—") {
    return `${cleanPlace}, ${formattedDate}`;
  }
  if (cleanPlace) return cleanPlace;
  if (formattedDate && formattedDate !== "—") return formattedDate;
  return "—";
}

export function getCurriculumLabel(curriculumType: string): string {
  if (curriculumType === "KURIKULUM_2013") return "Kurikulum 2013";
  if (curriculumType === "CUSTOM") return "Kurikulum Khusus";
  return "Kurikulum Merdeka / Nasional";
}

export function getSchoolInitials(name: string): string {
  const stopWords = new Set([
    "sd",
    "sdn",
    "mi",
    "tk",
    "kb",
    "ra",
    "smp",
    "smpn",
    "mts",
    "sma",
    "sman",
    "ma",
    "smk",
    "smkn",
    "negeri",
    "swasta",
    "islam",
    "terpadu",
    "paud",
  ]);
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => Boolean(w) && !/^\d+$/.test(w));
  const significant = words.filter((w) => !stopWords.has(w.toLowerCase()));
  const fallbackWords =
    words.length > 0 ? words : name.trim().split(/\s+/).filter(Boolean);
  const pool = significant.length >= 2 ? significant : fallbackWords;
  return pool
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("") || "SK";
}
