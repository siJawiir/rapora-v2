import { describe, expect, it } from "vitest";
import type { ReportCardItem } from "@/features/report-cards/types/report-card.types";
import {
  buildCocurricularSummaryText,
  buildLedgerCsv,
  computeStudentAverage,
  generateVerificationCode,
  maskStudentNameForPublic,
} from "./report-card-helpers";

describe("Report card domain helpers", () => {
  it("menyamarkan nama siswa untuk halaman verifikasi publik", () => {
    expect(maskStudentNameForPublic("Bima Pratama Putra")).toBe("B*** P*** P***");
    expect(maskStudentNameForPublic("Alya")).toBe("A***");
    expect(maskStudentNameForPublic("   ")).toBe("***");
  });

  it("menghasilkan kode verifikasi berawalan RPR-", () => {
    const code = generateVerificationCode();
    expect(code).toMatch(/^RPR-[A-F0-9]{10}$/);
  });

  it("menyusun ringkasan deskripsi kokurikuler dari dimensi terbaik", () => {
    const text = buildCocurricularSummaryText("Bima", [
      { dimensionName: "Kemandirian", rating: "MB" },
      { dimensionName: "Kolaborasi", rating: "BSB" },
      { dimensionName: "Komunikasi", rating: "BSH" },
    ]);
    expect(text).toContain("Bima berkembang sangat baik");
    expect(text).toContain("Kolaborasi dan Komunikasi");
  });

  it("menghitung rata-rata nilai dan mengekspor CSV leger dengan BOM", () => {
    const card: ReportCardItem = {
      id: "rc-1",
      studentId: "st-1",
      enrollmentId: "en-1",
      rollNumber: 1,
      fullName: "Alya Putri",
      nis: "1001",
      nisn: "00123",
      gender: "P",
      curriculumType: "KURIKULUM_NASIONAL",
      status: "APPROVED",
      version: 1,
      homeroomNote: null,
      spiritualPredicate: null,
      spiritualDescription: null,
      socialPredicate: null,
      socialDescription: null,
      sickDays: 1,
      permitDays: 0,
      absentDays: 0,
      verificationCode: null,
      approvedByName: null,
      publishedAt: null,
      acknowledgementCount: 0,
      cocurricularDescription: null,
      subjects: [
        {
          id: "rcs-1",
          subjectId: "sub-mtk",
          subjectCode: "MTK",
          subjectName: "Matematika",
          reportOrder: 1,
          finalScore: 90,
          predicate: "A",
          description: null,
          kkm: 75,
          knowledgeScore: null,
          knowledgePredicate: null,
          knowledgeDescription: null,
          skillScore: null,
          skillPredicate: null,
          skillDescription: null,
          descriptionSource: "AUTO",
        },
        {
          id: "rcs-2",
          subjectId: "sub-bin",
          subjectCode: "BIN",
          subjectName: "Bahasa Indonesia",
          reportOrder: 2,
          finalScore: 85,
          predicate: "B",
          description: null,
          kkm: 75,
          knowledgeScore: null,
          knowledgePredicate: null,
          knowledgeDescription: null,
          skillScore: null,
          skillPredicate: null,
          skillDescription: null,
          descriptionSource: "AUTO",
        },
      ],
      extracurriculars: [],
    };

    expect(computeStudentAverage(card.subjects)).toBe(87.5);
    const csv = buildLedgerCsv(
      "5A",
      "PAS Ganjil",
      [
        { id: "sub-mtk", code: "MTK", name: "Matematika" },
        { id: "sub-bin", code: "BIN", name: "Bahasa Indonesia" },
      ],
      [card]
    );
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("Alya Putri");
    expect(csv).toContain("87.5");
  });
});
