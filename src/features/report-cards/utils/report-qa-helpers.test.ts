import { describe, expect, it } from "vitest";
import { auditReportCardsDeterministic } from "@/features/report-cards/utils/report-qa-helpers";

describe("report-qa-helpers", () => {
  it("detects empty homeroom note and empty subject description", () => {
    const res = auditReportCardsDeterministic([
      {
        id: "rc-1",
        fullName: "Aqila Zahra",
        homeroomNote: "",
        subjects: [{ subjectName: "Jati Diri", description: "" }],
      },
    ]);

    expect(res.readyCount).toBe(0);
    expect(res.issues.some((i) => i.category === "EMPTY_NOTE")).toBe(true);
    expect(res.issues.some((i) => i.category === "EMPTY_SUBJECT_DESC")).toBe(true);
  });

  it("flags wrong peer name inside homeroom note", () => {
    const res = auditReportCardsDeterministic([
      {
        id: "rc-1",
        fullName: "Aqila Zahra",
        homeroomNote: "Ananda Bagas menunjukkan perkembangan sangat baik.",
        subjects: [{ subjectName: "Jati Diri", description: "Sudah berkembang sesuai harapan." }],
      },
      {
        id: "rc-2",
        fullName: "Bagas Pratama",
        homeroomNote: "Bagas aktif dalam kegiatan bermain bersama teman.",
        subjects: [{ subjectName: "Jati Diri", description: "Mandiri dan percaya diri." }],
      },
    ]);

    expect(res.issues.some((i) => i.reportCardId === "rc-1" && i.category === "WRONG_NAME")).toBe(
      true
    );
  });

  it("flags identical duplicated homeroom notes across students", () => {
    const res = auditReportCardsDeterministic([
      {
        id: "rc-1",
        fullName: "Siti Aminah",
        homeroomNote: "Ananda rajin dan bersemangat mengikuti pembelajaran semester ini.",
        subjects: [{ subjectName: "NABP", description: "Baik sekali." }],
      },
      {
        id: "rc-2",
        fullName: "Rizky Maulana",
        homeroomNote: "Ananda rajin dan bersemangat mengikuti pembelajaran semester ini.",
        subjects: [{ subjectName: "NABP", description: "Baik sekali." }],
      },
    ]);

    expect(res.issues.filter((i) => i.category === "DUPLICATE_NOTE")).toHaveLength(2);
  });

  it("reports 100% readiness when all notes and descriptions are clean and unique", () => {
    const res = auditReportCardsDeterministic([
      {
        id: "rc-1",
        fullName: "Nadia Putri",
        homeroomNote: "Nadia menunjukkan empati yang tinggi kepada teman sebaya.",
        subjects: [{ subjectName: "STEAM", description: "Antusias bereksplorasi." }],
      },
    ]);

    expect(res.readinessPercent).toBe(100);
    expect(res.issues).toHaveLength(0);
  });
});
