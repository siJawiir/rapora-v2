import type { DimensionGroup } from "@/generated/prisma/client";

export const PROFILE_DIMENSIONS_SEED: {
  code: string;
  group: DimensionGroup;
  name: string;
  description: string;
  order: number;
}[] = [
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
  {
    code: "P5RA_TAADDUB",
    group: "P5RA",
    name: "Berkeadaban (Ta'addub)",
    description:
      "Menjunjung tinggi akhlak mulia, karakter, identitas, dan integritas.",
    order: 101,
  },
  {
    code: "P5RA_QUDWAH",
    group: "P5RA",
    name: "Keteladanan (Qudwah)",
    description:
      "Kepeloporan, panutan, inspirator, dan tuntunan dalam kebaikan.",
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
    description:
      "Pemahaman dan pengamalan beragama yang tidak berlebih-lebihan maupun abai.",
    order: 104,
  },
  {
    code: "P5RA_TAWAZUN",
    group: "P5RA",
    name: "Berimbang (Tawazun)",
    description:
      "Keseimbangan antara kehidupan duniawi dan ukhrawi secara harmonis.",
    order: 105,
  },
  {
    code: "P5RA_ITIDAL",
    group: "P5RA",
    name: "Lurus dan Tegas (I'tidal)",
    description:
      "Menempatkan sesuatu pada tempatnya dan melaksanakan hak serta kewajiban secara proporsional.",
    order: 106,
  },
  {
    code: "P5RA_MUSAWAH",
    group: "P5RA",
    name: "Kesetaraan (Musawah)",
    description:
      "Persamaan harkat dan martabat manusia tanpa diskriminasi.",
    order: 107,
  },
  {
    code: "P5RA_SYURA",
    group: "P5RA",
    name: "Musyawarah (Syura)",
    description:
      "Menyelesaikan persoalan bersama melalui dialog yang saling menghormati.",
    order: 108,
  },
  {
    code: "P5RA_TASAMUH",
    group: "P5RA",
    name: "Toleransi (Tasamuh)",
    description:
      "Mengakui dan menghormati perbedaan dalam aspek keagamaan maupun sosial budaya.",
    order: 109,
  },
  {
    code: "P5RA_TATHAWWUR",
    group: "P5RA",
    name: "Dinamis dan Inovatif (Tathawwur wa Ibtikar)",
    description:
      "Terbuka terhadap perubahan positif dan melahirkan inovasi bermanfaat.",
    order: 110,
  },
];
