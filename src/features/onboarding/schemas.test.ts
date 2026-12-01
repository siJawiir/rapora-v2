import { describe, expect, it } from "vitest";
import {
  bootstrapSchoolSchema,
  isMadrasahLevel,
  isPaudLevel,
  slugifySchoolName,
} from "./schemas/onboarding.schemas";

describe("Onboarding & Bootstrap Schemas", () => {
  it("mendeteksi jenjang Madrasah dan PAUD dengan akurat", () => {
    expect(isMadrasahLevel("MI")).toBe(true);
    expect(isMadrasahLevel("RA")).toBe(true);
    expect(isMadrasahLevel("SD")).toBe(false);

    expect(isPaudLevel("PAUD_TK")).toBe(true);
    expect(isPaudLevel("RA")).toBe(true);
    expect(isPaudLevel("SMP")).toBe(false);
  });

  it("membuat slug sekolah yang bersih dan aman untuk URL", () => {
    expect(slugifySchoolName("SDIT Harapan Bangsa 01!")).toBe(
      "sdit-harapan-bangsa-01"
    );
    expect(slugifySchoolName("   ")).toBe("sekolah");
  });

  it("memvalidasi payload bootstrap sekolah dan menolak format tahun ajaran salah", () => {
    const valid = bootstrapSchoolSchema.safeParse({
      adminName: "Ahmad Fauzan",
      adminEmail: "admin@sekolah.sch.id",
      adminPassword: "Password123!",
      adminGender: "L",
      schoolName: "MI Al-Falah",
      level: "MI",
      ownership: "SWASTA",
      curriculumType: "KURIKULUM_NASIONAL",
      npsn: "12345678",
      address: "Jl. Pendidikan No. 1",
      city: "Bandung",
      academicYearName: "2026/2027",
    });
    expect(valid.success).toBe(true);

    const invalidYear = bootstrapSchoolSchema.safeParse({
      adminName: "Ahmad Fauzan",
      adminEmail: "admin@sekolah.sch.id",
      adminPassword: "Password123!",
      adminGender: "L",
      schoolName: "MI Al-Falah",
      level: "MI",
      ownership: "SWASTA",
      curriculumType: "KURIKULUM_NASIONAL",
      address: "Jl. Pendidikan No. 1",
      academicYearName: "2026-2027",
    });
    expect(invalidYear.success).toBe(false);
  });
});
