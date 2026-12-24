import { z } from "zod";

export const EDUCATION_LEVEL_VALUES = [
  "PAUD_TPA",
  "PAUD_KB",
  "PAUD_TK",
  "RA",
  "SD",
  "MI",
  "SMP",
  "MTS",
  "SMA",
  "MA",
  "SMK",
  "MAK",
  "PAKET_A",
  "PAKET_B",
  "PAKET_C",
] as const;

export type EducationLevelValue = (typeof EDUCATION_LEVEL_VALUES)[number];

const EDUCATION_LEVEL_LABELS: Record<EducationLevelValue, string> = {
  PAUD_TPA: "PAUD / TPA",
  PAUD_KB: "PAUD / KB",
  PAUD_TK: "PAUD / TK",
  RA: "RA",
  SD: "SD",
  MI: "MI",
  SMP: "SMP",
  MTS: "MTs",
  SMA: "SMA",
  MA: "MA",
  SMK: "SMK",
  MAK: "MAK",
  PAKET_A: "Paket A",
  PAKET_B: "Paket B",
  PAKET_C: "Paket C",
};

export function getEducationLevelLabel(level: string): string {
  return (
    (EDUCATION_LEVEL_LABELS as Partial<Record<string, string>>)[level] ??
    level.replaceAll("_", " ")
  );
}

export const EDUCATION_LEVEL_OPTIONS: {
  id: EducationLevelValue;
  label: string;
  desc: string;
}[] = [
  { id: "PAUD_TK", label: "PAUD / TK", desc: "Fase Fondasi · Naratif & Observasi" },
  { id: "RA", label: "RA (Madrasah)", desc: "Fase Fondasi · KMA 450/2024 + P5RA" },
  { id: "SD", label: "SD", desc: "Fase A–C · Guru Kelas & Mapel" },
  { id: "MI", label: "MI (Madrasah)", desc: "Fase A–C · 5 Mapel PAI + B. Arab" },
  { id: "SMP", label: "SMP", desc: "Fase D · Guru Mata Pelajaran" },
  { id: "MTS", label: "MTs (Madrasah)", desc: "Fase D · KMA 450/2024 + P5RA" },
  { id: "SMA", label: "SMA", desc: "Fase E–F · Mapel Umum & Pilihan" },
  { id: "MA", label: "MA (Madrasah)", desc: "Fase E–F · PAI + Peminatan + P5RA" },
  { id: "SMK", label: "SMK / MAK", desc: "Fase E–F · Kejuruan & PKL" },
];

export const MADRASAH_LEVELS: ReadonlySet<EducationLevelValue> = new Set([
  "RA",
  "MI",
  "MTS",
  "MA",
  "MAK",
]);

export const PAUD_LEVELS: ReadonlySet<EducationLevelValue> = new Set([
  "PAUD_TPA",
  "PAUD_KB",
  "PAUD_TK",
  "RA",
]);

export function isMadrasahLevel(level: EducationLevelValue): boolean {
  return MADRASAH_LEVELS.has(level);
}

export function isPaudLevel(level: EducationLevelValue): boolean {
  return PAUD_LEVELS.has(level);
}

export function isEarlyChildhoodScope(
  level: string,
  phase?: string | null
): boolean {
  return PAUD_LEVELS.has(level as EducationLevelValue) || phase === "FONDASI";
}

export function slugifySchoolName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "sekolah";
}

export const applyPresetSchema = z.object({
  level: z.enum(EDUCATION_LEVEL_VALUES),
  curriculumType: z.enum(["KURIKULUM_NASIONAL", "KURIKULUM_2013"]),
});

export const updateSchoolProfileSchema = z.object({
  name: z.string().trim().min(3, "Nama sekolah minimal 3 karakter."),
  level: z.enum(EDUCATION_LEVEL_VALUES),
  ownership: z.enum(["NEGERI", "SWASTA"]),
  governingBody: z.string().trim().max(120).optional().or(z.literal("")),
  npsn: z.string().trim().max(20).optional().or(z.literal("")),
  nss: z.string().trim().max(30).optional().or(z.literal("")),
  accreditation: z.string().trim().max(10).optional().or(z.literal("")),
  address: z.string().trim().min(5, "Alamat minimal 5 karakter."),
  village: z.string().trim().max(80).optional().or(z.literal("")),
  district: z.string().trim().max(80).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  province: z.string().trim().max(80).optional().or(z.literal("")),
  postalCode: z.string().trim().max(10).optional().or(z.literal("")),
  phone: z.string().trim().max(25).optional().or(z.literal("")),
  email: z.email("Email sekolah tidak valid.").optional().or(z.literal("")),
  website: z.string().trim().max(120).optional().or(z.literal("")),
  principalStaffId: z.uuid().optional().or(z.literal("")),
  aiTone: z.enum(["NETRAL", "ISLAMI", "KRISTIANI", "HANGAT_PAUD"]),
});
