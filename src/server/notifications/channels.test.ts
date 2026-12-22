import { describe, expect, it } from "vitest";
import {
  buildWhatsAppBroadcastLink,
  buildWhatsAppShareLink,
  normalizeIndonesianPhone,
} from "@/server/notifications/channels";
import { dedupeRecipientUserIds } from "@/server/notifications/dispatch";

describe("notifications helpers", () => {
  it("normalizes Indonesian phone formats to 62xxx", () => {
    expect(normalizeIndonesianPhone("0812-3456-7890")).toBe("6281234567890");
    expect(normalizeIndonesianPhone("+62 813 1111 2222")).toBe("6281311112222");
    expect(normalizeIndonesianPhone("85700001111")).toBe("6285700001111");
  });

  it("builds wa.me share and broadcast links safely", () => {
    const direct = buildWhatsAppShareLink("081234567890", "Halo orang tua");
    expect(direct).toContain("https://wa.me/6281234567890?text=");
    expect(direct).toContain("Halo%20orang%20tua");

    const broadcast = buildWhatsAppBroadcastLink(
      "Outing Class",
      "Bawa botol minum.",
      "TK Islam Bakti"
    );
    expect(broadcast.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(broadcast)).toContain("Outing Class");
    expect(decodeURIComponent(broadcast)).toContain("TK Islam Bakti");
  });

  it("deduplicates recipients and excludes actor user ID", () => {
    const list = dedupeRecipientUserIds(
      ["u-1", null, "u-2", "u-1", undefined, "u-3"],
      "u-2"
    );
    expect(list).toEqual(["u-1", "u-3"]);
  });
});
