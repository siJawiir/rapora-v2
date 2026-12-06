import { describe, expect, it } from "vitest";
import { buildPageNumbers, clampPage, paginateItems } from "@/lib/pagination";

describe("pagination helpers", () => {
  it("clampPage membatasi halaman pada rentang 1..totalPages", () => {
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(-3, 5)).toBe(1);
    expect(clampPage(3, 5)).toBe(3);
    expect(clampPage(9, 5)).toBe(5);
    expect(clampPage(2, 0)).toBe(1);
    expect(clampPage(Number.NaN, 4)).toBe(1);
  });

  it("paginateItems memotong daftar dan menghitung rentang baris dengan akurat", () => {
    const source = Array.from({ length: 25 }, (_, idx) => idx + 1);

    const first = paginateItems(source, 1, 10);
    expect(first.items).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(first.totalPages).toBe(3);
    expect(first.startItem).toBe(1);
    expect(first.endItem).toBe(10);

    const last = paginateItems(source, 3, 10);
    expect(last.items).toEqual([21, 22, 23, 24, 25]);
    expect(last.startItem).toBe(21);
    expect(last.endItem).toBe(25);

    const clamped = paginateItems(source.slice(0, 5), 4, 10);
    expect(clamped.page).toBe(1);
    expect(clamped.items).toEqual([1, 2, 3, 4, 5]);
    expect(clamped.startItem).toBe(1);
    expect(clamped.endItem).toBe(5);
  });

  it("paginateItems menangani array kosong dengan aman", () => {
    const empty = paginateItems([], 2, 10);
    expect(empty).toEqual({
      items: [],
      page: 1,
      pageSize: 10,
      totalItems: 0,
      totalPages: 1,
      startItem: 0,
      endItem: 0,
    });
  });

  it("buildPageNumbers menyusun ellipsis untuk jumlah halaman besar", () => {
    expect(buildPageNumbers(2, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(buildPageNumbers(1, 12)).toEqual([1, 2, "ellipsis", 12]);
    expect(buildPageNumbers(6, 12)).toEqual([
      1,
      "ellipsis",
      5,
      6,
      7,
      "ellipsis",
      12,
    ]);
    expect(buildPageNumbers(12, 12)).toEqual([1, "ellipsis", 11, 12]);
  });
});
