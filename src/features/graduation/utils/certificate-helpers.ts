const MONTHS_ID = [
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

export function formatDateId(isoDate: string | null | undefined): string {
  if (!isoDate) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate.trim());
  if (!match) return isoDate;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = MONTHS_ID.at(monthIdx);
  if (!monthName || day < 1 || day > 31) return isoDate;
  return `${day} ${monthName} ${year}`;
}

export function formatBirthPlaceDateId(
  place: string | null | undefined,
  isoDate: string | null | undefined
): string {
  const formatted = formatDateId(isoDate);
  const cleanPlace = place?.trim() ?? "";
  if (cleanPlace && formatted !== "—") return `${cleanPlace}, ${formatted}`;
  if (cleanPlace) return cleanPlace;
  return formatted;
}

export function getSchoolEmblemInitials(name: string): string {
  const stopWords = new Set(["tk", "sd", "smp", "sma", "smk", "ra", "mi", "mts", "ma", "islam"]);
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && !stopWords.has(w.toLowerCase()));
  const selected = words.length > 0 ? words : name.trim().split(/\s+/);
  return selected
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}
