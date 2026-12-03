import { describe, expect, it } from "vitest";
import {
  buildDirectionsGeojson,
  directionsFitCoordinates,
} from "@/features/map/lib/directions-geojson";
import type { DirectionsEndpoints } from "@/features/map/types/directions";
import type { DirectRoute, TransferJourney } from "@/types/map";

const endpoints = {
  from: { id: "f", name: "From", lat: 9.0, lon: 38.7 },
  to: { id: "t", name: "To", lat: 9.1, lon: 38.8 },
} as DirectionsEndpoints;

const direct = {
  routeId: "r1",
  operator: { code: "SHEGER", name: "Sheger", color: "#15803D" },
  board: { id: "b", name: "B", lat: 9.01, lon: 38.71 },
  alight: { id: "a", name: "A", lat: 9.09, lon: 38.79 },
  shape: { type: "LineString", coordinates: [[38.71, 9.01], [38.79, 9.09]] },
} as unknown as DirectRoute;

const journey = {
  id: "j1",
  legs: [
    { mode: "WALK", operator: null, shape: { type: "LineString", coordinates: [[38.7, 9.0], [38.71, 9.01]] } },
    { mode: "BUS", operator: { color: "#123456" }, shape: { type: "LineString", coordinates: [[38.71, 9.01], [38.79, 9.09]] } },
  ],
} as unknown as TransferJourney;

describe("buildDirectionsGeojson", () => {
  it("draws a direct route as ride line plus a walk to board and a walk from alight", () => {
    const fc = buildDirectionsGeojson({ selectedDirect: direct, selectedJourney: null, endpoints });
    expect(fc?.features.map((f) => f.properties?.kind)).toEqual(["transit", "walk", "walk"]);
    expect(fc?.features[0].properties?.color).toBe("#15803D");
    expect(fc?.features[1].geometry).toEqual({
      type: "LineString",
      coordinates: [[38.7, 9.0], [38.71, 9.01]],
    });
    expect(fc?.features[2].geometry).toEqual({
      type: "LineString",
      coordinates: [[38.79, 9.09], [38.8, 9.1]],
    });
  });

  it("draws a transfer journey leg by leg, walk legs uncoloured", () => {
    const fc = buildDirectionsGeojson({ selectedDirect: null, selectedJourney: journey, endpoints });
    expect(fc?.features.map((f) => f.properties)).toEqual([
      { kind: "walk" },
      { kind: "transit", color: "#123456" },
    ]);
  });

  it("draws nothing when no result is selected", () => {
    expect(
      buildDirectionsGeojson({ selectedDirect: null, selectedJourney: null, endpoints }),
    ).toBeNull();
  });
});

describe("directionsFitCoordinates", () => {
  it("includes the ride line and both endpoints", () => {
    expect(
      directionsFitCoordinates({ selectedDirect: direct, selectedJourney: null, endpoints }),
    ).toEqual([[38.71, 9.01], [38.79, 9.09], [38.7, 9.0], [38.8, 9.1]]);
  });

  it("flattens every leg of a transfer journey", () => {
    expect(
      directionsFitCoordinates({ selectedDirect: null, selectedJourney: journey, endpoints }),
    ).toHaveLength(6);
  });

  it("returns null without endpoints or a selection", () => {
    expect(
      directionsFitCoordinates({ selectedDirect: direct, selectedJourney: null, endpoints: null }),
    ).toBeNull();
    expect(
      directionsFitCoordinates({ selectedDirect: null, selectedJourney: null, endpoints }),
    ).toBeNull();
  });
});
