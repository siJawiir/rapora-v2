import { describe, expect, it } from "vitest";
import {
  formatBirthPlaceDate,
  formatIndonesianDate,
  getCurriculumLabel,
  getSchoolInitials,
  isEarlyChildhoodLevel,
} from "./report-print-helpers";

describe("report-print-helpers", () => {
  it("mendeteksi jenjang PAUD/TK/RA dan fase FONDASI", () => {
    expect(isEarlyChildhoodLevel("PAUD_TK", "FONDASI")).toBe(true);
    expect(isEarlyChildhoodLevel("PAUD_KB", "A")).toBe(true);
    expect(isEarlyChildhoodLevel("RA", null)).toBe(true);
    expect(isEarlyChildhoodLevel("SD", "FONDASI")).toBe(true);
    expect(isEarlyChildhoodLevel("SD", "A")).toBe(false);
    expect(isEarlyChildhoodLevel("SMP", "D")).toBe(false);
    expect(isEarlyChildhoodLevel("SMK", "E")).toBe(false);
  });

  it("memformat tanggal ISO ke format Indonesia tanpa pergeseran zona waktu", () => {
    expect(formatIndonesianDate("2026-12-07")).toBe("7 Desember 2026");
    expect(formatIndonesianDate("2020-05-14")).toBe("14 Mei 2020");
    expect(formatIndonesianDate(null)).toBe("—");
  });

  it("memformat tempat & tanggal lahir dengan bersih", () => {
    expect(formatBirthPlaceDate("Jakarta", "2020-05-14")).toBe(
      "Jakarta, 14 Mei 2020"
    );
    expect(formatBirthPlaceDate("Bandung", null)).toBe("Bandung");
    expect(formatBirthPlaceDate(null, "2020-05-14")).toBe("14 Mei 2020");
    expect(formatBirthPlaceDate(null, null)).toBe("—");
  });

  it("memetakan label kurikulum dan inisial sekolah", () => {
    expect(getCurriculumLabel("KURIKULUM_NASIONAL")).toBe(
      "Kurikulum Merdeka / Nasional"
    );
    expect(getCurriculumLabel("KURIKULUM_2013")).toBe("Kurikulum 2013");
    expect(getSchoolInitials("TK Islam Harapan Bangsa")).toBe("HB");
    expect(getSchoolInitials("SDN 01 Menteng")).toBe("SM");
  });
});
