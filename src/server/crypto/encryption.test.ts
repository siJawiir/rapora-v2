import { describe, expect, it } from "vitest";
import {
  decryptSensitive,
  encryptSensitive,
  hashBlindIndex,
  maskNik,
} from "./encryption";

describe("Sensitive Data Encryption", () => {
  it("mengenkripsi dan mendekripsi NIK secara akurat dengan IV acak", () => {
    const nik = "3201011205120004";
    const c1 = encryptSensitive(nik);
    const c2 = encryptSensitive(nik);
    expect(c1).not.toBe(nik);
    expect(c1).not.toBe(c2);
    expect(decryptSensitive(c1)).toBe(nik);
    expect(decryptSensitive(c2)).toBe(nik);
  });

  it("menghasilkan blind index deterministik dan masking NIK aman", () => {
    expect(hashBlindIndex("3201011205120004")).toBe(
      hashBlindIndex(" 3201011205120004 ")
    );
    expect(maskNik("3201011205120004")).toBe("3201********0004");
  });
});
