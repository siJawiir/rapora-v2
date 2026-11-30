import { describe, expect, it } from "vitest";
import {
  allocateTrackSeats,
  calculateDistanceMeters,
  PERMENDIKDASMEN_3_2025_QUOTAS,
} from "./selection-engine";

describe("SPMB Selection Engine (Permendikdasmen 3/2025)", () => {
  it("mengalokasikan kuota SD tanpa jalur prestasi dan mengalihkan sisa kuota mutasi ke domisili", () => {
    const seats = allocateTrackSeats(100, PERMENDIKDASMEN_3_2025_QUOTAS.SD, 2);
    expect(seats.achievement).toBe(0);
    expect(seats.transferDuty).toBe(2);
    expect(seats.affirmation).toBe(20);
    expect(seats.domicile).toBe(78); // 75 + 3 sisa mutasi
    expect(
      seats.domicile + seats.affirmation + seats.achievement + seats.transferDuty
    ).toBe(100);
  });

  it("menghitung jarak Haversine domisili dalam meter dengan akurat", () => {
    // Monas ke Bundaran HI (~2.2 km)
    const distance = calculateDistanceMeters(
      -6.175392,
      106.827153,
      -6.194957,
      106.823045
    );
    expect(distance).toBeGreaterThan(2000);
    expect(distance).toBeLessThan(2400);
  });
});
