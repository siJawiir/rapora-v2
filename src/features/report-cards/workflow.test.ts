import { describe, expect, it } from "vitest";
import {
  assertReportCardTransition,
  canTransitionReportCard,
} from "./workflow";

describe("Report Card Workflow State Machine", () => {
  it("mengizinkan alur resmi DRAFT -> IN_REVIEW -> SUBMITTED -> APPROVED -> PUBLISHED", () => {
    expect(canTransitionReportCard("DRAFT", "IN_REVIEW")).toBe(true);
    expect(canTransitionReportCard("IN_REVIEW", "SUBMITTED")).toBe(true);
    expect(canTransitionReportCard("SUBMITTED", "APPROVED")).toBe(true);
    expect(canTransitionReportCard("APPROVED", "PUBLISHED")).toBe(true);
  });

  it("menolak loncatan status ilegal (mis. DRAFT langsung PUBLISHED)", () => {
    expect(canTransitionReportCard("DRAFT", "PUBLISHED")).toBe(false);
    expect(() => assertReportCardTransition("DRAFT", "PUBLISHED")).toThrow();
  });

  it("wajib menyertakan alasan saat membuka kembali rapor PUBLISHED dan menaikkan versi", () => {
    expect(() =>
      assertReportCardTransition("PUBLISHED", "IN_REVIEW", "")
    ).toThrow(/alasan revisi/i);

    const res = assertReportCardTransition(
      "PUBLISHED",
      "IN_REVIEW",
      "Perbaikan kesalahan ketik nama siswa pada deskripsi Matematika."
    );
    expect(res.incrementsVersion).toBe(true);
  });
});
