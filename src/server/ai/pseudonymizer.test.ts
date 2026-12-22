import { describe, expect, it } from "vitest";
import {
  depseudonymizeText,
  depseudonymizeValue,
  pseudonymizeNames,
} from "./pseudonymizer";
import {
  buildWhatsAppShareLink,
  normalizeIndonesianPhone,
} from "../notifications/channels";

describe("AI Pseudonymizer & Free WhatsApp Helper", () => {
  it("menyembunyikan nama asli sebelum ke AI dan mengembalikannya setelah respons", () => {
    const prompt = "Buatkan narasi untuk Bima Pratama yang dibimbing Ibu Rina.";
    const { sanitized, map } = pseudonymizeNames(prompt, [
      { role: "SISWA", name: "Bima Pratama" },
      { role: "GURU", name: "Ibu Rina" },
    ]);

    expect(sanitized).not.toContain("Bima Pratama");
    expect(sanitized).toContain("[SISWA_1]");
    expect(sanitized).toContain("[GURU_1]");

    const aiReply = "[SISWA_1] menunjukkan perkembangan sangat baik bersama [GURU_1].";
    expect(depseudonymizeText(aiReply, map)).toBe(
      "Bima Pratama menunjukkan perkembangan sangat baik bersama Ibu Rina."
    );
  });

  it("mengembalikan nama bertanda kutip/backslash di objek tanpa merusak JSON", () => {
    const trickyName = 'Bima "Bintang" \\ Pratama';
    const { map } = pseudonymizeNames(trickyName, [
      { role: "SISWA", name: trickyName },
    ]);

    const restored = depseudonymizeValue(
      {
        summary: "[SISWA_1] aktif di kelas.",
        tips: ["Dukung [SISWA_1] membaca."],
        score: 90,
      },
      map
    );

    expect(restored.summary).toBe(`${trickyName} aktif di kelas.`);
    expect(restored.tips[0]).toBe(`Dukung ${trickyName} membaca.`);
    expect(restored.score).toBe(90);
  });

  it("menormalisasi nomor Indonesia dan membuat link wa.me gratis", () => {
    expect(normalizeIndonesianPhone("0812-3456-7890")).toBe("6281234567890");
    const link = buildWhatsAppShareLink("081234567890", "Rapor telah terbit");
    expect(link).toBe("https://wa.me/6281234567890?text=Rapor%20telah%20terbit");
  });
});
