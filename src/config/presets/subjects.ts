import type {
  EducationLevel,
  SubjectGroup,
  SubjectKind,
} from "@/generated/prisma/client";

export interface SubjectPresetItem {
  code: string;
  name: string;
  shortName: string;
  kind: SubjectKind;
  group: SubjectGroup;
  isHomeroomDefault: boolean;
}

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

const SD_CORE: SubjectPresetItem[] = [
  { code: "PP", name: "Pendidikan Pancasila", shortName: "Pancasila", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
  { code: "BIN", name: "Bahasa Indonesia", shortName: "B. Indonesia", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
  { code: "MTK", name: "Matematika", shortName: "Matematika", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
  { code: "IPAS", name: "Ilmu Pengetahuan Alam dan Sosial", shortName: "IPAS", kind: "SUBJECT", group: "GROUP_A", isHomeroomDefault: true },
  { code: "PJOK", name: "Pendidikan Jasmani, Olahraga, dan Kesehatan", shortName: "PJOK", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: false },
  { code: "SBD", name: "Seni dan Budaya", shortName: "Seni Budaya", kind: "SUBJECT", group: "GROUP_B", isHomeroomDefault: true },
  { code: "BING", name: "Bahasa Inggris", shortName: "B. Inggris", kind: "SUBJECT", group: "GENERAL", isHomeroomDefault: false },
];

const SMP_CORE: SubjectPresetItem[] = [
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

const SMA_CORE: SubjectPresetItem[] = [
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

const PABP_SUBJECT: SubjectPresetItem = {
  code: "PABP",
  name: "Pendidikan Agama dan Budi Pekerti",
  shortName: "Agama",
  kind: "SUBJECT",
  group: "RELIGION",
  isHomeroomDefault: false,
};

export function getSubjectPresetForLevel(
  level: EducationLevel
): SubjectPresetItem[] {
  switch (level) {
    case "PAUD_TPA":
    case "PAUD_KB":
    case "PAUD_TK":
    case "RA":
      return PAUD_ELEMENTS;
    case "SD":
    case "PAKET_A":
      return [PABP_SUBJECT, ...SD_CORE];
    case "MI":
      return [...MADRASAH_PAI_SUBJECTS, ...SD_CORE];
    case "SMP":
    case "PAKET_B":
      return [PABP_SUBJECT, ...SMP_CORE];
    case "MTS":
      return [...MADRASAH_PAI_SUBJECTS, ...SMP_CORE];
    case "SMA":
    case "SMK":
    case "PAKET_C":
      return [PABP_SUBJECT, ...SMA_CORE];
    case "MA":
    case "MAK":
      return [...MADRASAH_PAI_SUBJECTS, ...SMA_CORE];
  }
}
