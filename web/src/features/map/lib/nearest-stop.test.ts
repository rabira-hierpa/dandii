import { describe, expect, it } from "vitest";
import { nearestStopTo } from "@/features/map/lib/nearest-stop";

function stop(id: string, lon: number, lat: number, nameAm?: string): GeoJSON.Feature {
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates: [lon, lat] },
    properties: { stopId: id, name: id.toUpperCase(), nameAm: nameAm ?? null },
  };
}

describe("nearestStopTo", () => {
  const stops = [stop("far", 38.9, 9.1), stop("near", 38.7601, 9.0101, "ቅርብ"), stop("mid", 38.8, 9.05)];

  it("returns the closest stop with its Amharic name", () => {
    expect(nearestStopTo(stops, 9.01, 38.76)).toEqual({
      id: "near",
      name: "NEAR",
      nameAm: "ቅርብ",
      lat: 9.0101,
      lon: 38.7601,
    });
  });

  it("returns null when there are no stops", () => {
    expect(nearestStopTo([], 9.01, 38.76)).toBeNull();
  });
});
