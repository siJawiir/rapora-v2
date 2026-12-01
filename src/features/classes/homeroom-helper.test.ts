import { describe, expect, it } from "vitest";
import { getDefaultHomeroomSubjectIds } from "./utils/homeroom-helper";

describe("Homeroom Subject Checklist Helper", () => {
  it("memilih mapel default wali kelas berdasarkan flag master tanpa hardcode kode mapel", () => {
    const masterSubjects = [
      { id: "s-1", code: "BIN", name: "Bahasa Indonesia", isHomeroomDefault: true },
      { id: "s-2", code: "MTK", name: "Matematika", isHomeroomDefault: true },
      { id: "s-3", code: "PJOK", name: "PJOK", isHomeroomDefault: false },
      { id: "s-4", code: "TAHFIDZ", name: "Tahfidz Kustom", isHomeroomDefault: true },
    ];

    expect(getDefaultHomeroomSubjectIds(masterSubjects)).toEqual([
      "s-1",
      "s-2",
      "s-4",
    ]);
  });
});
