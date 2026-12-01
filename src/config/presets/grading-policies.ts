import type { CurriculumType } from "@/generated/prisma/client";

export const GRADING_POLICY_PRESETS: {
  name: string;
  curriculumType: CurriculumType;
  scaleType: "NUMERIC_100" | "QUALITATIVE" | "K13_DUAL";
  defaultKktp: number | null;
  components: { key: string; label: string; weight: number; domain?: string }[];
  predicateRanges?: { min: number; code: string; label: string }[];
  qualitativeScale?: { code: string; label: string }[];
}[] = [
  {
    name: "Kurikulum Nasional (Numerik 0–100)",
    curriculumType: "KURIKULUM_NASIONAL",
    scaleType: "NUMERIC_100",
    defaultKktp: 75,
    components: [
      { key: "SLM", label: "Sumatif Lingkup Materi", weight: 60 },
      { key: "SAS", label: "Sumatif Akhir Semester", weight: 40 },
    ],
    predicateRanges: [
      { min: 90, code: "A", label: "Sangat Baik" },
      { min: 80, code: "B", label: "Baik" },
      { min: 70, code: "C", label: "Cukup" },
      { min: 0, code: "D", label: "Perlu Bimbingan" },
    ],
  },
  {
    name: "PAUD / RA (Naratif & Ceklis Perkembangan)",
    curriculumType: "KURIKULUM_NASIONAL",
    scaleType: "QUALITATIVE",
    defaultKktp: null,
    components: [{ key: "OBS", label: "Observasi & Bukti Karya", weight: 100 }],
    qualitativeScale: [
      { code: "BB", label: "Belum Berkembang" },
      { code: "MB", label: "Mulai Berkembang" },
      { code: "BSH", label: "Berkembang Sesuai Harapan" },
      { code: "BSB", label: "Berkembang Sangat Baik" },
    ],
  },
  {
    name: "Kurikulum 2013 (KI-3 Pengetahuan & KI-4 Keterampilan)",
    curriculumType: "KURIKULUM_2013",
    scaleType: "K13_DUAL",
    defaultKktp: 75,
    components: [
      { key: "PH", label: "Penilaian Harian (KI-3)", weight: 50, domain: "KI3_KNOWLEDGE" },
      { key: "PTS", label: "Penilaian Tengah Semester (KI-3)", weight: 25, domain: "KI3_KNOWLEDGE" },
      { key: "PAS", label: "Penilaian Akhir Semester (KI-3)", weight: 25, domain: "KI3_KNOWLEDGE" },
      { key: "PRAKTIK", label: "Praktik / Proyek / Portofolio (KI-4)", weight: 100, domain: "KI4_SKILL" },
    ],
    predicateRanges: [
      { min: 92, code: "A", label: "Sangat Baik" },
      { min: 83, code: "B", label: "Baik" },
      { min: 75, code: "C", label: "Cukup" },
      { min: 0, code: "D", label: "Kurang" },
    ],
  },
];
