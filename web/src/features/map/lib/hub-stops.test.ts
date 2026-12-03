import { describe, expect, it } from "vitest";
import { hubStopsFromFeatures } from "@/features/map/lib/hub-stops";

describe("hubStopsFromFeatures", () => {
  it("maps GeoJSON points to stops, swapping [lon, lat] into lat/lon", () => {
    const stops = hubStopsFromFeatures({
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: { type: "Point", coordinates: [38.76, 9.01] },
          properties: { stopId: "s1", name: "Piassa", nameAm: "ፒያሳ" },
        },
        {
          type: "Feature",
          geometry: { type: "Point", coordinates: [38.8, 9.05] },
          properties: { stopId: "s2", name: "Bole" },
        },
      ],
    });
    expect(stops).toEqual([
      { id: "s1", name: "Piassa", nameAm: "ፒያሳ", lat: 9.01, lon: 38.76 },
      { id: "s2", name: "Bole", nameAm: null, lat: 9.05, lon: 38.8 },
    ]);
  });
});
