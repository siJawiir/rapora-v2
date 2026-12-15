import type {
  AggregationMethod,
  CurriculumType,
  RemedialRule,
  ScaleType,
  SubjectGroup,
  SubjectKind,
} from "../../src/generated/prisma/client";

export type CanonicalSubjectCode =
  | "CP-NABP"
  | "CP-JD"
  | "CP-STEAM"
  | "PROG-KOKUR";

export type PaudGradeKey = "A" | "B";

export interface PaudSubjectDefinition {
  code: CanonicalSubjectCode;
  name: string;
  shortName: string;
  kind: SubjectKind;
  group: SubjectGroup;
  isHomeroomDefault: boolean;
  reportOrder: number;
  description: string;
}

export interface PaudLearningOutcomeDefinition {
  subjectCode: Exclude<CanonicalSubjectCode, "PROG-KOKUR">;
  phase: "FONDASI";
  element: string;
  description: string;
}

export interface PaudObjectiveDefinition {
  subjectCode: CanonicalSubjectCode;
  gradeKey: PaudGradeKey;
  code: string;
  description: string;
  shortDescription: string;
  order: number;
  hasLearningOutcome: boolean;
}

export const PAUD_SUBJECTS: PaudSubjectDefinition[] = [
  {
    code: "CP-NABP",
    name: "Nilai Agama dan Budi Pekerti",
    shortName: "Agama & Budi Pekerti",
    kind: "PAUD_ELEMENT",
    group: "GENERAL",
    isHomeroomDefault: true,
    reportOrder: 1,
    description:
      "Elemen Capaian Pembelajaran Fase Fondasi (BSKAP No. 032/2024 & 046/2025) terintegrasi penguatan nilai keislaman (KMA No. 450/2024 & SK Dirjen Pendis No. 3211/2022).",
  },
  {
    code: "CP-JD",
    name: "Jati Diri",
    shortName: "Jati Diri",
    kind: "PAUD_ELEMENT",
    group: "GENERAL",
    isHomeroomDefault: true,
    reportOrder: 2,
    description:
      "Elemen Capaian Pembelajaran Fase Fondasi tentang pengelolaan emosi, identitas diri, penyesuaian aturan/norma, dan fungsi gerak motorik kasar, halus, serta taktil.",
  },
  {
    code: "CP-STEAM",
    name: "Dasar-Dasar Literasi, Matematika, Sains, Teknologi, Rekayasa, dan Seni",
    shortName: "Literasi & STEAM",
    kind: "PAUD_ELEMENT",
    group: "GENERAL",
    isHomeroomDefault: true,
    reportOrder: 3,
    description:
      "Elemen Capaian Pembelajaran Fase Fondasi tentang kemampuan berkomunikasi, pramembaca-pramenulis, pra-matematika, eksplorasi sains-teknologi-rekayasa, dan ekspresi seni.",
  },
  {
    code: "PROG-KOKUR",
    name: "Kokurikuler, Pembiasaan Keislaman & Muatan Lokal",
    shortName: "Kokurikuler & Mulok",
    kind: "PROGRAM",
    group: "LOCAL_CONTENT",
    isHomeroomDefault: true,
    reportOrder: 4,
    description:
      "Program pembiasaan keislaman khas satuan (Iqro', hafalan surat pendek, hadis pilihan, doa harian, praktik sholat tuma'ninah), pembelajaran kontekstual luar kelas (P5/P5RA), dan muatan lokal Bahasa Jawa.",
  },
];

export const PAUD_LEARNING_OUTCOMES: PaudLearningOutcomeDefinition[] = [
  {
    subjectCode: "CP-NABP",
    phase: "FONDASI",
    element: "Nilai Agama dan Budi Pekerti",
    description:
      "Anak percaya kepada Tuhan Yang Maha Esa, mulai mengenal dan mempraktikkan ajaran pokok sesuai dengan agama dan kepercayaannya, berpartisipasi aktif dalam menjaga kebersihan, kesehatan, dan keselamatan diri, menghargai sesama manusia dengan berbagai perbedaan serta mempraktikkan perilaku baik dan berakhlak mulia, dan menghargai alam dengan cara merawat serta menunjukkan rasa sayang terhadap makhluk hidup ciptaan Tuhan.",
  },
  {
    subjectCode: "CP-JD",
    phase: "FONDASI",
    element: "Jati Diri",
    description:
      "Anak mengenali, mengekspresikan, dan mengelola emosi diri serta membangun hubungan sosial secara sehat, memahami identitas diri yang terbentuk oleh ragam budaya serta bangga sebagai anak Indonesia, menyesuaikan diri dengan lingkungan, aturan, dan norma yang berlaku, serta menggunakan fungsi gerak motorik kasar, halus, dan taktil untuk mengeksplorasi dan memanipulasi berbagai objek dan lingkungan sekitar.",
  },
  {
    subjectCode: "CP-STEAM",
    phase: "FONDASI",
    element: "Dasar-Dasar Literasi, Matematika, Sains, Teknologi, Rekayasa, dan Seni",
    description:
      "Anak mengenali dan memahami berbagai informasi serta mengomunikasikan perasaan dan pikiran secara lisan, tulisan, atau media lain, menunjukkan minat dalam kegiatan pramembaca dan pramenulis, menggunakan konsep pra-matematika untuk memecahkan masalah sehari-hari, menunjukkan kemampuan berpikir kritis, kreatif, dan kolaboratif melalui observasi, eksplorasi, dan eksperimen sains-teknologi-rekayasa, serta mengeksplorasi dan mengekspresikan berbagai karya seni.",
  },
];

export const PAUD_OBJECTIVES: PaudObjectiveDefinition[] = [
  // CP-NABP (TK A)
  {
    subjectCode: "CP-NABP",
    gradeKey: "A",
    code: "NABP-A1",
    shortDescription: "Mengenal Tuhan YME & Ciptaan-Nya",
    description:
      "Mengenal keberadaan Allah SWT melalui benda dan makhluk ciptaan-Nya di lingkungan sekitar",
    order: 1,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "A",
    code: "NABP-A2",
    shortDescription: "Meniru Ibadah Pokok dengan Bimbingan",
    description:
      "Mengenal dan meniru gerakan ibadah pokok (berdoa sebelum/sesudah kegiatan, gerakan wudhu dan sholat) dengan bimbingan",
    order: 2,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "A",
    code: "NABP-A3",
    shortDescription: "Mengenal Cara Hidup Bersih & Sehat",
    description:
      "Mengenal cara hidup bersih dan sehat (mencuci tangan, menggosok gigi, menjaga kebersihan pakaian dan kelas)",
    order: 3,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "A",
    code: "NABP-A4",
    shortDescription: "Mengenal Aturan Keselamatan Diri",
    description:
      "Mengenal aturan keselamatan diri dari benda berbahaya, lingkungan sekitar, dan situasi berisiko",
    order: 4,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "A",
    code: "NABP-A5",
    shortDescription: "Meniru Perilaku Santun & Akhlak Mulia",
    description:
      "Mengenal dan meniru perilaku santun (mengucap salam, tolong, terima kasih, dan maaf) dalam berinteraksi",
    order: 5,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "A",
    code: "NABP-A6",
    shortDescription: "Mengenal Perbedaan Karakteristik Teman",
    description:
      "Mengenal perbedaan ciri fisik, kesukaan, dan kebiasaan teman di lingkungan sekolah",
    order: 6,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "A",
    code: "NABP-A7",
    shortDescription: "Mengenal Cara Merawat Lingkungan Alam",
    description:
      "Mengenal cara merawat lingkungan sekitar (membuang sampah pada tempatnya, tidak merusak fasilitas dan taman)",
    order: 7,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "A",
    code: "NABP-A8",
    shortDescription: "Mengenal Cara Menyayangi Makhluk Hidup",
    description:
      "Mengenal cara menyayangi hewan dan tumbuhan di sekitar dengan pengawasan pendidik",
    order: 8,
    hasLearningOutcome: true,
  },

  // CP-NABP (TK B)
  {
    subjectCode: "CP-NABP",
    gradeKey: "B",
    code: "NABP-B1",
    shortDescription: "Mengagumi Ciptaan Allah & Membedakannya",
    description:
      "Mengagumi kebesaran Allah SWT melalui ciptaan-Nya serta membedakan ciptaan Tuhan dan buatan manusia",
    order: 1,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "B",
    code: "NABP-B2",
    shortDescription: "Mempraktikkan Ibadah Pokok Secara Mandiri",
    description:
      "Mempraktikkan ibadah pokok secara tertib dan mandiri sesuai tuntunan (doa harian, tata cara wudhu, dan gerakan sholat)",
    order: 2,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "B",
    code: "NABP-B3",
    shortDescription: "Membiasakan Hidup Bersih & Sehat Mandiri",
    description:
      "Membiasakan perilaku hidup bersih dan sehat secara mandiri sebagai wujud rasa syukur kepada Allah SWT",
    order: 3,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "B",
    code: "NABP-B4",
    shortDescription: "Menjaga Keselamatan & Perlindungan Diri",
    description:
      "Menjaga keselamatan dan melindungi diri di berbagai situasi serta memahami batasan sentuhan aman",
    order: 4,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "B",
    code: "NABP-B5",
    shortDescription: "Membiasakan Akhlak Mulia Sehari-hari",
    description:
      "Membiasakan perilaku jujur, sabar, peduli, berbagi, dan sopan santun sebagai akhlak mulia sehari-hari",
    order: 5,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "B",
    code: "NABP-B6",
    shortDescription: "Menghargai Keberagaman & Bekerja Sama",
    description:
      "Menghargai perbedaan karakteristik teman, bersikap ramah, dan mau bekerja sama tanpa membeda-bedakan",
    order: 6,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "B",
    code: "NABP-B7",
    shortDescription: "Aktif Menjaga Kelestarian Lingkungan Alam",
    description:
      "Berpartisipasi aktif menjaga kebersihan, kelestarian, dan kerapian lingkungan alam di sekolah dan rumah",
    order: 7,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-NABP",
    gradeKey: "B",
    code: "NABP-B8",
    shortDescription: "Merawat & Menyayangi Hewan serta Tumbuhan",
    description:
      "Merawat dan menunjukkan rasa kasih sayang terhadap hewan serta tumbuhan sebagai sesama makhluk ciptaan Tuhan",
    order: 8,
    hasLearningOutcome: true,
  },

  // CP-JD (TK A)
  {
    subjectCode: "CP-JD",
    gradeKey: "A",
    code: "JD-A1",
    shortDescription: "Mengenali Kebutuhan, Keinginan & Minat",
    description:
      "Mengenali kebutuhan dasar (makan, minum, istirahat, ke toilet), keinginan, serta kegiatan main yang diminati",
    order: 1,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "A",
    code: "JD-A2",
    shortDescription: "Mengenal Identitas Diri, Keluarga & Budaya",
    description:
      "Mengenal identitas diri (nama lengkap, jenis kelamin, anggota keluarga, dan budaya/lagu daerah sederhana)",
    order: 2,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "A",
    code: "JD-A3",
    shortDescription: "Mengenali & Menyebutkan Emosi Dasar",
    description:
      "Mengenali dan menyebutkan emosi dasar (senang, sedih, marah, takut) pada diri sendiri dengan bantuan guru",
    order: 3,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "A",
    code: "JD-A4",
    shortDescription: "Bermain Bersama & Belajar Bergiliran",
    description:
      "Bermain bersama teman, belajar menunggu giliran, dan merespons emosi teman di kelas",
    order: 4,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "A",
    code: "JD-A5",
    shortDescription: "Sikap Positif & Berani Berkegiatan",
    description:
      "Menunjukkan sikap positif terhadap diri, keluarga, dan sekolah serta berani tampil/berkegiatan",
    order: 5,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "A",
    code: "JD-A6",
    shortDescription: "Mengenal Kesepakatan & Aturan Kelas",
    description:
      "Mengenal kesepakatan kelas, antre, dan aturan bermain bersama dengan pengingat guru",
    order: 6,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "A",
    code: "JD-A7",
    shortDescription: "Gerak Dasar Motorik Kasar & Keseimbangan",
    description:
      "Melakukan gerak dasar lokomotor dan non-lokomotor (berjalan, berlari, melompat, melempar, keseimbangan) secara terkoordinasi",
    order: 7,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "A",
    code: "JD-A8",
    shortDescription: "Koordinasi Jari & Motorik Halus Awal",
    description:
      "Menggerakkan jari dan pergelangan tangan (meremas, merobek, menempel, menggunting lurus, memegang krayon/pensil)",
    order: 8,
    hasLearningOutcome: true,
  },

  // CP-JD (TK B)
  {
    subjectCode: "CP-JD",
    gradeKey: "B",
    code: "JD-B1",
    shortDescription: "Mengungkapkan Kebutuhan & Pilihan Bertanggung Jawab",
    description:
      "Mengungkapkan kebutuhan, keinginan, dan pilihan minat secara tepat serta bertanggung jawab atas pilihannya",
    order: 1,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "B",
    code: "JD-B2",
    shortDescription: "Bangga Identitas Diri, Budaya & Anak Indonesia",
    description:
      "Memahami identitas diri, latar keluarga, serta menunjukkan rasa bangga terhadap budaya daerah dan identitas anak Indonesia",
    order: 2,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "B",
    code: "JD-B3",
    shortDescription: "Mengelola Emosi Secara Wajar & Sehat",
    description:
      "Mengenali, mengekspresikan, dan mengelola emosi secara wajar serta menenangkan diri saat kecewa atau marah",
    order: 3,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "B",
    code: "JD-B4",
    shortDescription: "Membangun Pertemanan Sehat & Empati",
    description:
      "Membangun pertemanan sehat, berbagi, menyelesaikan konflik sederhana secara damai, dan menunjukkan empati",
    order: 4,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "B",
    code: "JD-B5",
    shortDescription: "Mandiri, Percaya Diri & Bertanggung Jawab",
    description:
      "Menunjukkan kemandirian, kepercayaan diri, rasa tanggung jawab, dan sikap positif dalam berbagai peran",
    order: 5,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "B",
    code: "JD-B6",
    shortDescription: "Konsisten Menyesuaikan Aturan & Norma",
    description:
      "Menyesuaikan diri secara konsisten terhadap aturan, tata tertib sekolah, serta norma kesopanan masyarakat",
    order: 6,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "B",
    code: "JD-B7",
    shortDescription: "Mengontrol Motorik Kasar, Kelincahan & Keseimbangan",
    description:
      "Mengontrol gerak motorik kasar, kelincahan, kekuatan, dan keseimbangan tubuh secara terarah dan aman",
    order: 7,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-JD",
    gradeKey: "B",
    code: "JD-B8",
    shortDescription: "Koordinasi Motorik Halus & Taktil Terampil",
    description:
      "Memanfaatkan koordinasi motorik halus dan taktil secara terampil (menggunting pola, menjiplak, merangkai, memegang alat tulis dengan benar)",
    order: 8,
    hasLearningOutcome: true,
  },

  // CP-STEAM (TK A)
  {
    subjectCode: "CP-STEAM",
    gradeKey: "A",
    code: "STEAM-A1",
    shortDescription: "Menyimak Cerita & Instruksi Singkat",
    description:
      "Menyimak cerita/instruksi singkat (1–2 langkah) dan memahami pesan dari gambar atau media audio-visual",
    order: 1,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "A",
    code: "STEAM-A2",
    shortDescription: "Mengungkapkan Kalimat Pendek & Bercakap-cakap",
    description:
      "Mengungkapkan keinginan, perasaan, dan pengalaman sederhana dalam kalimat pendek serta mau bercakap-cakap",
    order: 2,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "A",
    code: "STEAM-A3",
    shortDescription: "Minat Buku Bergambar & Keaksaraan Awal",
    description:
      "Menunjukkan minat pada buku bergambar, mengenal bunyi huruf awal, serta mengenali namanya sendiri",
    order: 3,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "A",
    code: "STEAM-A4",
    shortDescription: "Coretan Bermakna & Meniru Bentuk Huruf",
    description:
      "Membuat coretan bermakna, menebalkan garis/lengkung, dan meniru bentuk huruf atau simbol sederhana",
    order: 4,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "A",
    code: "STEAM-A5",
    shortDescription: "Pra-Matematika: Bentuk, Warna, Pola & 1–10",
    description:
      "Mengenal nama, warna, bentuk geometri dasar, membilang benda 1–10, dan melanjutkan pola AB-AB sederhana",
    order: 5,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "A",
    code: "STEAM-A6",
    shortDescription: "Mengidentifikasi Masalah Sederhana Saat Bermain",
    description:
      "Mengidentifikasi masalah sederhana saat bermain dan mencoba satu solusi dengan bantuan guru",
    order: 6,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "A",
    code: "STEAM-A7",
    shortDescription: "Mengamati Alam Sekitar Melalui Pancaindra",
    description:
      "Mengamati benda, makhluk hidup, air, cuaca, dan perubahan alam sekitar melalui pancaindra",
    order: 7,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "A",
    code: "STEAM-A8",
    shortDescription: "Mengenal Teknologi Sederhana & Konstruksi Balok",
    description:
      "Mengenal fungsi alat/teknologi sederhana di rumah-sekolah serta menyusun balok/media menjadi bentuk sederhana",
    order: 8,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "A",
    code: "STEAM-A9",
    shortDescription: "Mengenal Beragam Lagu, Tari & Karya Seni",
    description:
      "Mengenal beragam lagu, gerak tari, warna, tekstur, dan karya seni di lingkungan sekitar",
    order: 9,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "A",
    code: "STEAM-A10",
    shortDescription: "Membuat Karya Seni Sederhana",
    description:
      "Membuat karya seni sederhana (mewarnai, kolase, finger painting, bernyanyi, bergerak mengikuti irama)",
    order: 10,
    hasLearningOutcome: true,
  },

  // CP-STEAM (TK B)
  {
    subjectCode: "CP-STEAM",
    gradeKey: "B",
    code: "STEAM-B1",
    shortDescription: "Memahami Informasi & Instruksi Bertahap",
    description:
      "Memahami informasi lisan/visual, instruksi bertahap (2–3 langkah), dan isi cerita serta menjawab pertanyaan secara tepat",
    order: 1,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "B",
    code: "STEAM-B2",
    shortDescription: "Berkomunikasi Runtut dalam Percakapan Dua Arah",
    description:
      "Mengomunikasikan ide, perasaan, dan cerita secara runtut, jelas, dan santun dalam percakapan dua arah",
    order: 2,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "B",
    code: "STEAM-B3",
    shortDescription: "Pramembaca: Bunyi, Simbol Huruf & Bahan Bacaan",
    description:
      "Menghubungkan bunyi dengan simbol huruf, memahami arah baca, dan antusias mengeksplorasi bahan bacaan sederhana",
    order: 3,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "B",
    code: "STEAM-B4",
    shortDescription: "Pramenulis: Menulis Kata & Gambar Berlabel",
    description:
      "Menulis huruf/kata sederhana dan mengekspresikan gagasan melalui tulisan awal atau gambar berlabel",
    order: 4,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "B",
    code: "STEAM-B5",
    shortDescription: "Pra-Matematika: Urutan, Pola & Operasi Konkret",
    description:
      "Membilang, mengurutkan, membandingkan jumlah, mengelompokkan ciri ganda, dan melengkapi pola/konsep penjumlahan-pengurangan konkret",
    order: 5,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "B",
    code: "STEAM-B6",
    shortDescription: "Menganalisis Masalah & Berpikir Kritis",
    description:
      "Menganalisis masalah sehari-hari, mencoba beberapa alternatif penyelesaian, dan menjelaskan alasannya",
    order: 6,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "B",
    code: "STEAM-B7",
    shortDescription: "Observasi & Eksperimen Sains Sebab-Akibat",
    description:
      "Melakukan observasi, perbandingan, dan eksperimen sains sederhana untuk memahami hubungan sebab-akibat",
    order: 7,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "B",
    code: "STEAM-B8",
    shortDescription: "Teknologi Sederhana & Rekayasa Konstruktif",
    description:
      "Menggunakan teknologi sederhana secara aman dan merancang konstruksi/karya rekayasa kreatif bersama teman",
    order: 8,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "B",
    code: "STEAM-B9",
    shortDescription: "Mengapresiasi Karya Seni & Menceritakannya",
    description:
      "Mengapresiasi beragam karya seni (musik, tari, rupa, kriya) serta menceritakan hal yang disukainya",
    order: 9,
    hasLearningOutcome: true,
  },
  {
    subjectCode: "CP-STEAM",
    gradeKey: "B",
    code: "STEAM-B10",
    shortDescription: "Menciptakan Karya Seni Orisinal Multi-Media",
    description:
      "Menciptakan karya seni orisinal dengan memadukan berbagai media, teknik, alat, dan ekspresi gerak/suara",
    order: 10,
    hasLearningOutcome: true,
  },

  // PROG-KOKUR (TK A)
  {
    subjectCode: "PROG-KOKUR",
    gradeKey: "A",
    code: "KOKUR-A1",
    shortDescription: "Mengenal Huruf Hijaiyah & Iqro' Awal",
    description:
      "Mengenal bentuk dan bunyi huruf hijaiyah dasar serta menirukan bacaan Iqro' jilid awal dengan bimbingan",
    order: 1,
    hasLearningOutcome: false,
  },
  {
    subjectCode: "PROG-KOKUR",
    gradeKey: "A",
    code: "KOKUR-A2",
    shortDescription: "Menirukan Hafalan Surat, Doa, Hadis & Sholat",
    description:
      "Menirukan hafalan surat pendek pilihan, doa harian, hadis pendek, dan gerakan sholat bersama-sama",
    order: 2,
    hasLearningOutcome: false,
  },
  {
    subjectCode: "PROG-KOKUR",
    gradeKey: "A",
    code: "KOKUR-A3",
    shortDescription: "Outing Class & Eksplorasi Kontekstual",
    description:
      "Mengikuti kegiatan pembelajaran luar kelas dengan antusias, bekerja sama, dan mengamati lingkungan sekitar",
    order: 3,
    hasLearningOutcome: false,
  },
  {
    subjectCode: "PROG-KOKUR",
    gradeKey: "A",
    code: "KOKUR-A4",
    shortDescription: "Mengenal Kosakata & Sapaan Bahasa Jawa",
    description:
      "Mengenal dan menirukan kosakata serta sapaan Bahasa Jawa krama sederhana sehari-hari",
    order: 4,
    hasLearningOutcome: false,
  },

  // PROG-KOKUR (TK B)
  {
    subjectCode: "PROG-KOKUR",
    gradeKey: "B",
    code: "KOKUR-B1",
    shortDescription: "Membaca Hijaiyah Berharakat & Iqro' Tajwid Dasar",
    description:
      "Membaca huruf hijaiyah berharakat melalui buku Iqro' sesuai tingkatan dengan pelafalan tajwid dasar yang tepat",
    order: 1,
    hasLearningOutcome: false,
  },
  {
    subjectCode: "PROG-KOKUR",
    gradeKey: "B",
    code: "KOKUR-B2",
    shortDescription: "Hafalan Surat, Hadis, Doa & Sholat Tuma'ninah",
    description:
      "Menghafal surat-surat pendek, hadis pilihan, doa harian beserta artinya secara sederhana, dan mempraktikkan sholat dengan tuma'ninah",
    order: 2,
    hasLearningOutcome: false,
  },
  {
    subjectCode: "PROG-KOKUR",
    gradeKey: "B",
    code: "KOKUR-B3",
    shortDescription: "Proyek Kontekstual Luar Kelas (P5/P5RA)",
    description:
      "Berkolaborasi aktif, kreatif, dan mandiri dalam proyek/eksplorasi kontekstual luar kelas (P5/P5RA & 7 Kebiasaan Anak Hebat)",
    order: 3,
    hasLearningOutcome: false,
  },
  {
    subjectCode: "PROG-KOKUR",
    gradeKey: "B",
    code: "KOKUR-B4",
    shortDescription: "Kosakata & Unggah-Ungguh Bahasa Jawa",
    description:
      "Menggunakan kosakata dan ungkapan Bahasa Jawa santun (unggah-ungguh) dalam percakapan sederhana",
    order: 4,
    hasLearningOutcome: false,
  },
];

export const PAUD_GRADING_POLICY: {
  name: string;
  curriculumType: CurriculumType;
  scaleType: ScaleType;
  aggregation: AggregationMethod;
  remedialRule: RemedialRule;
  roundingDecimals: number;
  descriptionMode: "TP_HIGH_LOW";
  isPreset: boolean;
  components: Array<{ key: string; label: string; weight: number }>;
  qualitativeScale: Array<{ code: string; label: string }>;
} = {
  name: "PAUD / RA (Naratif & Ceklis Perkembangan)",
  curriculumType: "KURIKULUM_NASIONAL",
  scaleType: "QUALITATIVE",
  aggregation: "AVERAGE",
  remedialRule: "MAX",
  roundingDecimals: 1,
  descriptionMode: "TP_HIGH_LOW",
  isPreset: true,
  components: [{ key: "OBS", label: "Observasi & Bukti Karya", weight: 100 }],
  qualitativeScale: [
    { code: "BB", label: "Belum Berkembang" },
    { code: "MB", label: "Mulai Berkembang" },
    { code: "BSH", label: "Berkembang Sesuai Harapan" },
    { code: "BSB", label: "Berkembang Sangat Baik" },
  ],
};

export function mapV1SubjectIdToCanonical(
  subjectId: number
): CanonicalSubjectCode | null {
  switch (subjectId) {
    case 1:
    case 5:
    case 6:
    case 31:
    case 34:
    case 38:
      return "CP-NABP";
    case 2:
    case 35:
    case 40:
      return "CP-JD";
    case 3:
    case 36:
    case 42:
      return "CP-STEAM";
    case 4:
      return "PROG-KOKUR";
    default:
      return null;
  }
}

const NABP_CODE_SUFFIX: Record<string, string> = {
  ABP001: "2",
  ABP002: "3",
  ABP003: "5",
  ABP004: "8",
  N11: "1",
  N12: "2",
  N21: "3",
  N22: "4",
  N31: "5",
  N32: "6",
  N41: "7",
  N42: "8",
};

const JD_CODE_SUFFIX: Record<string, string> = {
  JD001: "3",
  JD002: "2",
  JD003: "6",
  JD004: "8",
  J11: "1",
  J12: "2",
  J21: "5",
  J22: "2",
  J31: "3",
  J32: "4",
  J41: "5",
  J42: "6",
  J51: "7",
  J52: "8",
};

const STEAM_CODE_SUFFIX: Record<string, string> = {
  LMST001: "2",
  LMST002: "3",
  LMST003: "5",
  LMST004: "6",
  LMST005: "7",
  L11: "1",
  L12: "2",
  L13: "3",
  L21: "5",
  L22: "4",
  L31: "6",
  L32: "6",
  L33: "7",
  L41: "8",
  L42: "8",
  L51: "9",
  L52: "10",
};

const KOKUR_CODE_SUFFIX: Record<string, string> = {
  "KON 01": "1",
  KON01: "1",
  KON02: "2",
  KON03: "2",
  KON04: "3",
  KON05: "4",
};

function inferSuffixByKeyword(
  canonicalSubject: CanonicalSubjectCode,
  indicatorName: string
): string {
  const lower = indicatorName.toLowerCase();
  if (canonicalSubject === "CP-NABP") {
    if (lower.includes("ciptaan") || lower.includes("keberadaan")) return "1";
    if (lower.includes("ibadah") || lower.includes("doa") || lower.includes("sholat") || lower.includes("wudhu")) return "2";
    if (lower.includes("kebersihan") || lower.includes("bersih") || lower.includes("sehat")) return "3";
    if (lower.includes("keselamatan") || lower.includes("bahaya")) return "4";
    if (lower.includes("perbedaan") || lower.includes("berbeda")) return "6";
    if (lower.includes("alam") || lower.includes("lingkungan")) return "7";
    if (lower.includes("makhluk hidup") || lower.includes("hewan") || lower.includes("tumbuhan")) return "8";
    return "5";
  }
  if (canonicalSubject === "CP-JD") {
    if (lower.includes("kebutuhan") || lower.includes("minat")) return "1";
    if (lower.includes("identitas") || lower.includes("keluarga") || lower.includes("budaya")) return "2";
    if (lower.includes("emosi")) return "3";
    if (lower.includes("teman") || lower.includes("hubungan sosial")) return "4";
    if (lower.includes("aturan") || lower.includes("norma")) return "6";
    if (lower.includes("motorik kasar") || lower.includes("tubuh")) return "7";
    if (lower.includes("motorik") || lower.includes("taktil") || lower.includes("halus")) return "8";
    return "5";
  }
  if (canonicalSubject === "CP-STEAM") {
    if (lower.includes("reseptif") || lower.includes("menyimak")) return "1";
    if (lower.includes("ekspresif") || lower.includes("percakapan") || lower.includes("lisan")) return "2";
    if (lower.includes("pra-membaca") || lower.includes("keaksaraan")) return "3";
    if (lower.includes("pra-menulis") || lower.includes("menulis")) return "4";
    if (lower.includes("matematika") || lower.includes("benda") || lower.includes("pola")) return "5";
    if (lower.includes("kritis") || lower.includes("masalah")) return "6";
    if (lower.includes("alam") || lower.includes("observasi") || lower.includes("eksperimen")) return "7";
    if (lower.includes("teknologi") || lower.includes("rekayasa")) return "8";
    if (lower.includes("seni") && lower.includes("menyajikan")) return "10";
    if (lower.includes("seni")) return "9";
    return "1";
  }
  if (lower.includes("iqro") || lower.includes("hijaiyah")) return "1";
  if (lower.includes("surat") || lower.includes("hadist") || lower.includes("sholat") || lower.includes("doa")) return "2";
  if (lower.includes("jawa")) return "4";
  return "3";
}

export function mapV1IndicatorToObjectiveCode(args: {
  canonicalSubject: CanonicalSubjectCode;
  indicatorCode: string;
  indicatorName: string;
  gradeKey: PaudGradeKey;
}): string {
  const normalizedCode = args.indicatorCode.trim().toUpperCase();
  const compactCode = normalizedCode.replace(/\s+/g, "");
  const g = args.gradeKey;

  if (args.canonicalSubject === "CP-NABP") {
    const suffix =
      NABP_CODE_SUFFIX[normalizedCode] ??
      NABP_CODE_SUFFIX[compactCode] ??
      inferSuffixByKeyword(args.canonicalSubject, args.indicatorName);
    return `NABP-${g}${suffix}`;
  }
  if (args.canonicalSubject === "CP-JD") {
    const suffix =
      JD_CODE_SUFFIX[normalizedCode] ??
      JD_CODE_SUFFIX[compactCode] ??
      inferSuffixByKeyword(args.canonicalSubject, args.indicatorName);
    return `JD-${g}${suffix}`;
  }
  if (args.canonicalSubject === "CP-STEAM") {
    const suffix =
      STEAM_CODE_SUFFIX[normalizedCode] ??
      STEAM_CODE_SUFFIX[compactCode] ??
      inferSuffixByKeyword(args.canonicalSubject, args.indicatorName);
    return `STEAM-${g}${suffix}`;
  }

  const suffix =
    KOKUR_CODE_SUFFIX[normalizedCode] ??
    KOKUR_CODE_SUFFIX[compactCode] ??
    inferSuffixByKeyword(args.canonicalSubject, args.indicatorName);
  return `KOKUR-${g}${suffix}`;
}

export function mapPaudScoreToQualitative(
  score: number
): "BB" | "MB" | "BSH" | "BSB" {
  if (score < 1.5) return "BB";
  if (score < 2.5) return "MB";
  if (score < 3.5) return "BSH";
  return "BSB";
}
