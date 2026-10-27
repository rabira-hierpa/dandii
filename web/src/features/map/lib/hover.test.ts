import { describe, expect, it } from "vitest";
import {
  isOperatorHidden,
  operatorsByRouteId,
  resolveHover,
} from "@/features/map/lib/hover";

const operators = new Map<string, string | null>([
  ["r1", "SHEGER"],
  ["r2", "ANBESSA"],
  ["r3", null],
]);

function resolve(over: Partial<Parameters<typeof resolveHover>[0]> = {}) {
  return resolveHover({
    hoveredRouteId: "r1",
    selectedRouteId: null,
    hiddenOperators: [],
    operatorByRouteId: operators,
    ...over,
  });
}

describe("resolveHover", () => {
  it("passes a hover on a visible route through", () => {
    expect(resolve()).toEqual({
      visibleHoveredRouteId: "r1",
      effectiveHoverId: "r1",
    });
  });

  it("drops a hover whose operator layer was hidden mid-hover", () => {
    expect(resolve({ hiddenOperators: ["SHEGER"] })).toEqual({
      visibleHoveredRouteId: null,
      effectiveHoverId: null,
    });
  });

  it("stays visible but fetches no preview for the already-selected route", () => {
    expect(resolve({ selectedRouteId: "r1" })).toEqual({
      visibleHoveredRouteId: "r1",
      effectiveHoverId: null,
    });
  });

  it("keeps a route with no operator visible whatever is hidden", () => {
    const hidden = ["SHEGER", "ANBESSA"] as const;
    expect(
      resolve({ hoveredRouteId: "r3", hiddenOperators: [...hidden] })
        .visibleHoveredRouteId,
    ).toBe("r3");
  });

  it("resolves to nothing when no route is hovered", () => {
    expect(resolve({ hoveredRouteId: null })).toEqual({
      visibleHoveredRouteId: null,
      effectiveHoverId: null,
    });
  });
});

describe("isOperatorHidden", () => {
  it("treats a missing operator as never hidden", () => {
    expect(isOperatorHidden(["SHEGER"], null)).toBe(false);
    expect(isOperatorHidden(["SHEGER"], undefined)).toBe(false);
  });
});

describe("operatorsByRouteId", () => {
  it("indexes the network features, defaulting a missing operator to null", () => {
    const fc: GeoJSON.FeatureCollection = {
      type: "FeatureCollection",
      features: [
        { type: "Feature", geometry: { type: "LineString", coordinates: [] }, properties: { routeId: "a", operatorCode: "SHEGER" } },
        { type: "Feature", geometry: { type: "LineString", coordinates: [] }, properties: { routeId: "b" } },
      ],
    };
    expect([...operatorsByRouteId(fc)]).toEqual([
      ["a", "SHEGER"],
      ["b", null],
    ]);
    expect(operatorsByRouteId(null).size).toBe(0);
  });
});
