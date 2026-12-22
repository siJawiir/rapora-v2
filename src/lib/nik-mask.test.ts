import { describe, expect, it } from "vitest";
import { maskNikValue, resolveNikPreview } from "./nik-mask";

describe("nik-mask utilities", () => {
  it("masks a 16-digit Indonesian NIK preserving prefix and suffix", () => {
    expect(maskNikValue("3273011205120001")).toBe("3273********0001");
  });

  it("handles empty and short strings safely", () => {
    expect(maskNikValue(null)).toBeNull();
    expect(maskNikValue("")).toBeNull();
    expect(maskNikValue("1234")).toBe("****");
  });

  it("prefers cached nikMasked without calling decryptFn", () => {
    let called = false;
    const result = resolveNikPreview("3273********0001", "cipher", () => {
      called = true;
      return "3273011205120001";
    });
    expect(result).toBe("3273********0001");
    expect(called).toBe(false);
  });

  it("falls back to decryptFn only when nikMasked is absent", () => {
    const result = resolveNikPreview(null, "cipher", () => "3273011205120001");
    expect(result).toBe("3273********0001");
  });
});
