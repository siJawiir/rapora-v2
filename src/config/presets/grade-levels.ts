import type { EducationLevel, PhaseCode } from "@/generated/prisma/client";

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
