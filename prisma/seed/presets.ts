import type {
  CurriculumType,
  DimensionGroup,
  EducationLevel,
  PhaseCode,
  SubjectGroup,
  SubjectKind,
} from "@/generated/prisma/client";

/**
 * 8 Dimensi Profil Lulusan (Permendikdasmen 13/2025),
 * 6 Dimensi P5 (Kurikulum Merdeka 2022–2024),
 * dan 10 Nilai Rahmatan Lil 'Alamin / P5RA (KMA 450/2024 Madrasah Kemenag).
 */
export const PROFILE_DIMENSIONS_SEED: Array<{
  code: string;
  group: DimensionGroup;
  name: string;
  description: string;
  order: number;
}> = [
  // 8 Dimensi Profil Lulusan (Permendikdasmen 13/2025)
  {
    code: "PL_KEIMANAN",
    group: "PROFIL_LULUSAN",
    name: "Keimanan dan Ketakwaan terhadap Tuhan YME",
    description:
      "Menghayati dan mengamalkan nilai keimanan, ketakwaan, serta akhlak mulia dalam kehidupan sehari-hari.",
    order: 1,
  },
  {
    code: "PL_KEWARGAAN",
    group: "PROFIL_LULUSAN",
    name: "Kewargaan",
    description:
      "Menunjukkan rasa cinta tanah air, kepedulian sosial, toleransi, dan tanggung jawab sebagai warga negara dan dunia.",
    order: 2,
  },
  {
    code: "PL_PENALARAN_KRITIS",
    group: "PROFIL_LULUSAN",
    name: "Penalaran Kritis",
    description:
      "Mampu menganalisis informasi secara objektif, mengevaluasi bukti, dan mengambil keputusan berbasis logika.",
    order: 3,
  },
  {
    code: "PL_KREATIVITAS",
    group: "PROFIL_LULUSAN",
    name: "Kreativitas",
    description:
      "Menghasilkan gagasan, karya, dan solusi orisinal serta fleksibel dalam menghadapi persoalan nyata.",
    order: 4,
  },
  {
    code: "PL_KOLABORASI",
    group: "PROFIL_LULUSAN",
    name: "Kolaborasi",
    description:
      "Bekerja sama secara efektif, saling menghargai peran, dan berbagi tanggung jawab dalam tim.",
    order: 5,
  },
  {
    code: "PL_KEMANDIRIAN",
    group: "PROFIL_LULUSAN",
    name: "Kemandirian",
    description:
      "Bertanggung jawab atas proses dan hasil belajar diri sendiri serta mampu mengatur emosi dan waktu.",
    order: 6,
  },
  {
    code: "PL_KESEHATAN",
    group: "PROFIL_LULUSAN",
    name: "Kesehatan",
    description:
      "Menjaga kebugaran jasmani, pola hidup bersih dan sehat, serta kesejahteraan mental.",
    order: 7,
  },
  {
    code: "PL_KOMUNIKASI",
    group: "PROFIL_LULUSAN",
    name: "Komunikasi",
    description:
      "Menyampaikan gagasan secara jelas, santun, dan efektif secara lisan, tulisan, maupun multimodal.",
    order: 8,
  },

  // 10 Nilai Profil Pelajar Rahmatan Lil 'Alamin (P5RA - KMA 450/2024)
  {
    code: "P5RA_TAADDUB",
    group: "P5RA",
    name: "Berkeadaban (Ta'addub)",
    description: "Menjunjung tinggi akhlak mulia, karakter, identitas, dan integritas.",
    order: 101,
  },
  {
    code: "P5RA_QUDWAH",
    group: "P5RA",
    name: "Keteladanan (Qudwah)",
    description: "Kepeloporan, panutan, inspirator, dan tuntunan dalam kebaikan.",
    order: 102,
  },
  {
    code: "P5RA_MUWATHANAH",
    group: "P5RA",
    name: "Kewarganegaraan & Kebangsaan (Muwathanah)",
    description: "Sikap menerima keberadaan negara serta mencintai tanah air.",
    order: 103,
  },
  {
    code: "P5RA_TAWASSUTH",
    group: "P5RA",
    name: "Mengambil Jalan Tengah (Tawassuth)",
    description: "Pemahaman dan pengamalan beragama yang tidak berlebih-lebihan maupun abai.",
    order: 104,
  },
  {
    code: "P5RA_TAWAZUN",
    group: "P5RA",
    name: "Berimbang (Tawazun)",
    description: "Keseimbangan antara kehidupan duniawi dan ukhrawi secara harmonis.",
    order: 105,
  },
  {
    code: "P5RA_ITIDAL",
    group: "P5RA",
    name: "Lurus dan Tegas (I'tidal)",
    description: "Menempatkan sesuatu pada tempatnya dan melaksanakan hak serta kewajiban secara proporsional.",
    order: 106,
  },
  {
    code: "P5RA_MUSAWAH",
    group: "P5RA",
    name: "Kesetaraan (Musawah)",
    description: "Persamaan harkat dan martabat manusia tanpa diskriminasi.",
    order: 107,
  },
  {
    code: "P5RA_SYURA",
    group: "P5RA",
    name: "Musyawarah (Syura)",
    description: "Menyelesaikan persoalan bersama melalui dialog yang saling menghormati.",
    order: 108,
  },
  {
    code: "P5RA_TASAMUH",
    group: "P5RA",
    name: "Toleransi (Tasamuh)",
    description: "Mengakui dan menghormati perbedaan dalam aspek keagamaan maupun sosial budaya.",
    order: 109,
  },
  {
    code: "P5RA_TATHAWWUR",
    group: "P5RA",
    name: "Dinamis dan Inovatif (Tathawwur wa Ibtikar)",
    description: "Terbuka terhadap perubahan positif dan melahirkan inovasi bermanfaat.",
    order: 110,
  },
];

export interface SubjectPresetItem {
  code: string;
  name: string;
  shortName: string;
  kind: SubjectKind;
  group: SubjectGroup;
  isHomeroomDefault: boolean;
}

export interface GradeLevelPresetItem {
  name: string;
  numericLevel: number;
  phase: PhaseCode;
  isFinal: boolean;
  order: number;
}

export const GRADE_LEVEL_PRESETS: Record<EducationLevel, GradeLevelPresetItem[]> = {
  PAUD_TPA: [
    { name: "Kelompok TPA", numericLevel: 0, phase: "FONDASI", isFinal: true, order: 1 },
  ],
  PAUD_KB: [
    { name: "Kelompok Bermain", numericLevel: 0, phase: "FONDASI", isFinal: true, order: 1 },
  ],
  PAUD_TK: [
    { name: "TK A", numericLevel: 0, phase: "FONDASI", isFinal: false, order: 1 },
    { name: "TK B", numericLevel: 0, phase: "FONDASI", isFinal: true, order: 2 },
  ],
  RA: [
    { name: "RA A", numericLevel: 0, phase: "FONDASI", isFinal: false, order: 1 },
    { name: "RA B", numericLevel: 0, phase: "FONDASI", isFinal: true, order: 2 },
  ],
  SD: [
    { name: "Kelas 1", numericLevel: 1, phase: "A", isFinal: false, order: 1 },
    { name: "Kelas 2", numericLevel: 2, phase: "A", isFinal: false, order: 2 },
    { name: "Kelas 3", numericLevel: 3, phase: "B", isFinal: false, order: 3 },
    { name: "Kelas 4", numericLevel: 4, phase: "B", isFinal: false, order: 4 },
    { name: "Kelas 5", numericLevel: 5, phase: "C", isFinal: false, order: 5 },
    { name: "Kelas 6", numericLevel: 6, phase: "C", isFinal: true, order: 6 },
  ],
  MI: [
    { name: "Kelas 1", numericLevel: 1, phase: "A", isFinal: false, order: 1 },
    { name: "Kelas 2", numericLevel: 2, phase: "A", isFinal: false, order: 2 },
    { name: "Kelas 3", numericLevel: 3, phase: "B", isFinal: false, order: 3 },
    { name: "Kelas 4", numericLevel: 4, phase: "B", isFinal: false, order: 4 },
    { name: "Kelas 5", numericLevel: 5, phase: "C", isFinal: false, order: 5 },
    { name: "Kelas 6", numericLevel: 6, phase: "C", isFinal: true, order: 6 },
  ],
  SMP: [
    { name: "Kelas 7", numericLevel: 7, phase: "D", isFinal: false, order: 1 },
    { name: "Kelas 8", numericLevel: 8, phase: "D", isFinal: false, order: 2 },
    { name: "Kelas 9", numericLevel: 9, phase: "D", isFinal: true, order: 3 },
  ],
  MTS: [
    { name: "Kelas 7", numericLevel: 7, phase: "D", isFinal: false, order: 1 },
    { name: "Kelas 8", numericLevel: 8, phase: "D", isFinal: false, order: 2 },
    { name: "Kelas 9", numericLevel: 9, phase: "D", isFinal: true, order: 3 },
  ],
  SMA: [
    { name: "Kelas X", numericLevel: 10, phase: "E", isFinal: false, order: 1 },
    { name: "Kelas XI", numericLevel: 11, phase: "F", isFinal: false, order: 2 },
    { name: "Kelas XII", numericLevel: 12, phase: "F", isFinal: true, order: 3 },
  ],
  MA: [
    { name: "Kelas X", numericLevel: 10, phase: "E", isFinal: false, order: 1 },
    { name: "Kelas XI", numericLevel: 11, phase: "F", isFinal: false, order: 2 },
    { name: "Kelas XII", numericLevel: 12, phase: "F", isFinal: true, order: 3 },
  ],
  SMK: [
    { name: "Kelas X", numericLevel: 10, phase: "E", isFinal: false, order: 1 },
    { name: "Kelas XI", numericLevel: 11, phase: "F", isFinal: false, order: 2 },
    { name: "Kelas XII", numericLevel: 12, phase: "F", isFinal: true, order: 3 },
  ],
  MAK: [
    { name: "Kelas X", numericLevel: 10, phase: "E", isFinal: false, order: 1 },
    { name: "Kelas XI", numericLevel: 11, phase: "F", isFinal: false, order: 2 },
    { name: "Kelas XII", numericLevel: 12, phase: "F", isFinal: true, order: 3 },
  ],
  PAKET_A: [
    { name: "Tingkatan 1", numericLevel: 3, phase: "B", isFinal: false, order: 1 },
    { name: "Tingkatan 2", numericLevel: 6, phase: "C", isFinal: true, order: 2 },
  ],
  PAKET_B: [
    { name: "Tingkatan 3", numericLevel: 8, phase: "D", isFinal: false, order: 1 },
    { name: "Tingkatan 4", numericLevel: 9, phase: "D", isFinal: true, order: 2 },
  ],
  PAKET_C: [
    { name: "Tingkatan 5", numericLevel: 10, phase: "E", isFinal: false, order: 1 },
    { name: "Tingkatan 6", numericLevel: 12, phase: "F", isFinal: true, order: 2 },
  ],
};

const PAUD_ELEMENTS: SubjectPresetItem[] = [
  {
    code: "CP-NABP",
    name: "Nilai Agama dan Budi Pekerti",
    shortName: "Agama & Budi Pekerti",
    kind: "PAUD_ELEMENT",
    group: "GENERAL",
    isHomeroomDefault: true,
  },
  {
    code: "CP-JD",
    name: "Jati Diri",
    shortName: "Jati Diri",
    kind: "PAUD_ELEMENT",
    group: "GENERAL",
    isHomeroomDefault: true,
  },
  {
    code: "CP-STEAM",
    name: "Dasar-Dasar Literasi, Matematika, Sains, Teknologi, Rekayasa, dan Seni",
    shortName: "Literasi & STEAM",
    kind: "PAUD_ELEMENT",
    group: "GENERAL",
    isHomeroomDefault: true,
  },
];

const MADRASAH_PAI_SUBJECTS: SubjectPresetItem[] = [
  { code: "QH", name: "Al-Qur'an Hadis", shortName: "Qur'an Hadis", kind: "SUBJECT", group: "PAI_MADRASAH", isHomeroomDefault: false },
  { code: "AA", name: "Akidah Akhlak", shortName: "Akidah Akhlak", kind: "SUBJECT", group: "PAI_MADRASAH", isHomeroomDefault: false },
  { code: "FIK", name: "Fikih", shortName: "Fikih", kind: "SUBJECT", group: "PAI_MADRASAH", isHomeroomDefault: false },
  { code: "SKI", name: "Sejarah Kebudayaan Islam", shortName: "SKI", kind: "SUBJECT", group: "PAI_MADRASAH", isHomeroomDefault: false },
  { code: "BAR", name: "Bahasa Arab", shortName: "B. Arab", kind: "SUBJECT", group: "PAI_MADRASAH", isHomeroomDefault: false },
];

export function getSubjectPresetForLevel(level: EducationLevel): SubjectPresetItem[] {
  switch (level) {
    case "PAUD_TPA":
    case "PAUD_KB":
    case "PAUD_TK":
    case "RA":
      return PAUD_ELEMENTS;

    case "SD":
    case "PAKET_A":
      return [
        { code: "PABP", name: "Pendidikan Agama dan Budi Pekerti", shortName: "Agama", kind: "SUBJECT", group: "RELIGION", isHomeroomDefault: false },
        { code: "PP", name: "Pendidikan Pancasila", shortName: "Pancasila", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
        { code: "BIN", name: "Bahasa Indonesia", shortName: "B. Indonesia", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
        { code: "MTK", name: "Matematika", shortName: "Matematika", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
        { code: "IPAS", name: "Ilmu Pengetahuan Alam dan Sosial", shortName: "IPAS", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
        { code: "PJOK", name: "Pendidikan Jasmani, Olahraga, dan Kesehatan", shortName: "PJOK", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
        { code: "SBD", name: "Seni dan Budaya", shortName: "Seni Budaya", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: true },
        { code: "BING", name: "Bahasa Inggris", shortName: "B. Inggris", kind: "SUBJECT", group: "GENERAL", isHomeroomDefault: false },
      ];

    case "MI":
      return [
        ...MADRASAH_PAI_SUBJECTS,
        { code: "PP", name: "Pendidikan Pancasila", shortName: "Pancasila", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
        { code: "BIN", name: "Bahasa Indonesia", shortName: "B. Indonesia", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
        { code: "MTK", name: "Matematika", shortName: "Matematika", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
        { code: "IPAS", name: "Ilmu Pengetahuan Alam dan Sosial", shortName: "IPAS", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
        { code: "PJOK", name: "Pendidikan Jasmani, Olahraga, dan Kesehatan", shortName: "PJOK", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
        { code: "SBD", name: "Seni dan Budaya", shortName: "Seni Budaya", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: true },
        { code: "BING", name: "Bahasa Inggris", shortName: "B. Inggris", kind: "SUBJECT", group: "GENERAL", isHomeroomDefault: false },
      ];

    case "SMP":
    case "PAKET_B":
      return [
        { code: "PABP", name: "Pendidikan Agama dan Budi Pekerti", shortName: "Agama", kind: "SUBJECT", group: "RELIGION", isHomeroomDefault: false },
        { code: "PP", name: "Pendidikan Pancasila", shortName: "Pancasila", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "BIN", name: "Bahasa Indonesia", shortName: "B. Indonesia", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "MTK", name: "Matematika", shortName: "Matematika", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "IPA", name: "Ilmu Pengetahuan Alam", shortName: "IPA", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "IPS", name: "Ilmu Pengetahuan Sosial", shortName: "IPS", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "BING", name: "Bahasa Inggris", shortName: "B. Inggris", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "PJOK", name: "Pendidikan Jasmani, Olahraga, dan Kesehatan", shortName: "PJOK", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
        { code: "INF", name: "Informatika", shortName: "Informatika", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
        { code: "SBD", name: "Seni, Budaya, dan Prakarya", shortName: "Seni & Prakarya", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
      ];

    case "MTS":
      return [
        ...MADRASAH_PAI_SUBJECTS,
        { code: "PP", name: "Pendidikan Pancasila", shortName: "Pancasila", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "BIN", name: "Bahasa Indonesia", shortName: "B. Indonesia", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "MTK", name: "Matematika", shortName: "Matematika", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "IPA", name: "Ilmu Pengetahuan Alam", shortName: "IPA", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "IPS", name: "Ilmu Pengetahuan Sosial", shortName: "IPS", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "BING", name: "Bahasa Inggris", shortName: "B. Inggris", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "PJOK", name: "Pendidikan Jasmani, Olahraga, dan Kesehatan", shortName: "PJOK", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
        { code: "INF", name: "Informatika", shortName: "Informatika", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
        { code: "SBD", name: "Seni, Budaya, dan Prakarya", shortName: "Seni & Prakarya", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
      ];

    case "SMA":
    case "SMK":
    case "PAKET_C":
      return [
        { code: "PABP", name: "Pendidikan Agama dan Budi Pekerti", shortName: "Agama", kind: "SUBJECT", group: "RELIGION", isHomeroomDefault: false },
        { code: "PP", name: "Pendidikan Pancasila", shortName: "Pancasila", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "BIN", name: "Bahasa Indonesia", shortName: "B. Indonesia", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "MTK", name: "Matematika", shortName: "Matematika", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "BING", name: "Bahasa Inggris", shortName: "B. Inggris", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "SEJ", name: "Sejarah", shortName: "Sejarah", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "PJOK", name: "Pendidikan Jasmani, Olahraga, dan Kesehatan", shortName: "PJOK", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
        { code: "SBD", name: "Seni dan Budaya", shortName: "Seni Budaya", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
        { code: "FIS", name: "Fisika", shortName: "Fisika", kind: "SUBJECT", group: "GROUP_C_PEMINATAN", isHomeroomDefault: false },
        { code: "KIM", name: "Kimia", shortName: "Kimia", kind: "SUBJECT", group: "GROUP_C_PEMINATAN", isHomeroomDefault: false },
        { code: "BIO", name: "Biologi", shortName: "Biologi", kind: "SUBJECT", group: "GROUP_C_PEMINATAN", isHomeroomDefault: false },
        { code: "EKO", name: "Ekonomi", shortName: "Ekonomi", kind: "SUBJECT", group: "GROUP_C_PEMINATAN", isHomeroomDefault: false },
        { code: "SOS", name: "Sosiologi", shortName: "Sosiologi", kind: "SUBJECT", group: "GROUP_C_PEMINATAN", isHomeroomDefault: false },
        { code: "GEO", name: "Geografi", shortName: "Geografi", kind: "SUBJECT", group: "GROUP_C_PEMINATAN", isHomeroomDefault: false },
        { code: "INF", name: "Informatika", shortName: "Informatika", kind: "SUBJECT", group: "ELECTIVE", isHomeroomDefault: false },
      ];

    case "MA":
    case "MAK":
      return [
        ...MADRASAH_PAI_SUBJECTS,
        { code: "PP", name: "Pendidikan Pancasila", shortName: "Pancasila", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "BIN", name: "Bahasa Indonesia", shortName: "B. Indonesia", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "MTK", name: "Matematika", shortName: "Matematika", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "BING", name: "Bahasa Inggris", shortName: "B. Inggris", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "SEJ", name: "Sejarah", shortName: "Sejarah", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: false },
        { code: "PJOK", name: "Pendidikan Jasmani, Olahraga, dan Kesehatan", shortName: "PJOK", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
        { code: "SBD", name: "Seni dan Budaya", shortName: "Seni Budaya", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
        { code: "FIS", name: "Fisika", shortName: "Fisika", kind: "SUBJECT", group: "GROUP_C_PEMINATAN", isHomeroomDefault: false },
        { code: "KIM", name: "Kimia", shortName: "Kimia", kind: "SUBJECT", group: "GROUP_C_PEMINATAN", isHomeroomDefault: false },
        { code: "BIO", name: "Biologi", shortName: "Biologi", kind: "SUBJECT", group: "GROUP_C_PEMINATAN", isHomeroomDefault: false },
        { code: "EKO", name: "Ekonomi", shortName: "Ekonomi", kind: "SUBJECT", group: "GROUP_C_PEMINATAN", isHomeroomDefault: false },
      ];
  }
}

export const GRADING_POLICY_PRESETS: Array<{
  name: string;
  curriculumType: CurriculumType;
  scaleType: "NUMERIC_100" | "QUALITATIVE" | "K13_DUAL";
  defaultKktp: number | null;
  components: Array<{ key: string; label: string; weight: number; domain?: string }>;
  predicateRanges?: Array<{ min: number; code: string; label: string }>;
  qualitativeScale?: Array<{ code: string; label: string }>;
}> = [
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
    components: [
      { key: "OBS", label: "Observasi & Bukti Karya", weight: 100 },
    ],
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
