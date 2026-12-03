import { describe, expect, it } from "vitest";
import {
  deriveVisibility,
  selectedClosedStopIds,
  selectedLineColor,
  selectedRouteGeojson,
} from "@/features/map/lib/scene";
import type { RouteDetail } from "@/types/map";

const idle = {
  tab: "explore" as const,
  selectedRouteId: null,
  hasDirections: false,
  visibleHoveredRouteId: null,
  hoverStopCount: 0,
  detailStopCount: 0,
  hasDetail: false,
};

describe("deriveVisibility", () => {
  it("shows hub stops only on the bare Explore map", () => {
    expect(deriveVisibility(idle).showHubStops).toBe(true);
    expect(deriveVisibility({ ...idle, tab: "directions" }).showHubStops).toBe(false);
    expect(deriveVisibility({ ...idle, selectedRouteId: "r1" }).showHubStops).toBe(false);
    expect(deriveVisibility({ ...idle, visibleHoveredRouteId: "r1" }).showHubStops).toBe(false);
    expect(deriveVisibility({ ...idle, hasDirections: true }).showHubStops).toBe(false);
  });

  it("shows hover stops only for a hover with stops and no selection", () => {
    const hovering = { ...idle, visibleHoveredRouteId: "r1", hoverStopCount: 4 };
    expect(deriveVisibility(hovering).showHoverStops).toBe(true);
    expect(deriveVisibility({ ...hovering, hoverStopCount: 0 }).showHoverStops).toBe(false);
    expect(deriveVisibility({ ...hovering, selectedRouteId: "r2" }).showHoverStops).toBe(false);
  });

  it("shows the selected route's stops unless directions are drawn", () => {
    const selected = { ...idle, selectedRouteId: "r1", detailStopCount: 5 };
    expect(deriveVisibility(selected).showSelectedStops).toBe(true);
    expect(deriveVisibility({ ...selected, hasDirections: true }).showSelectedStops).toBe(false);
    expect(deriveVisibility({ ...selected, detailStopCount: 0 }).showSelectedStops).toBe(false);
  });

  it("fades the network while a hover, detail or journey is highlighted", () => {
    expect(deriveVisibility(idle).overlayActive).toBe(false);
    expect(deriveVisibility({ ...idle, visibleHoveredRouteId: "r1" }).overlayActive).toBe(true);
    expect(deriveVisibility({ ...idle, hasDetail: true }).overlayActive).toBe(true);
    expect(deriveVisibility({ ...idle, hasDirections: true }).overlayActive).toBe(true);
  });
});

describe("selectedRouteGeojson", () => {
  const line = { type: "LineString" as const, coordinates: [[38.7, 9], [38.8, 9]] };
  const network: GeoJSON.FeatureCollection = {
    type: "FeatureCollection",
    features: [
      { type: "Feature", geometry: line, properties: { routeId: "r1", closed: false } },
      { type: "Feature", geometry: line, properties: { routeId: "r2" } },
    ],
  };

  it("is null with nothing selected", () => {
    expect(selectedRouteGeojson(null, network, null)).toBeNull();
  });

  it("prefers the already-loaded network features for the route", () => {
    const fc = selectedRouteGeojson("r1", network, null);
    expect(fc?.features).toHaveLength(1);
    expect(fc?.features[0].properties?.routeId).toBe("r1");
  });

  it("falls back to the detail geometry when the network has not loaded", () => {
    const detail = { id: "r9", geojson: line, closure: null, stops: [] } as unknown as RouteDetail;
    expect(selectedRouteGeojson("r9", null, detail)?.features).toHaveLength(1);
  });

  it("is null when neither source has geometry", () => {
    expect(selectedRouteGeojson("r9", null, null)).toBeNull();
  });
});

describe("selectedLineColor", () => {
  it("uses the operator's colour and a green default without a detail", () => {
    expect(selectedLineColor(null)).toBe(selectedLineColor({ operator: { code: "SHEGER" } } as RouteDetail));
    expect(selectedLineColor({ operator: { code: "ANBESSA" } } as RouteDetail)).not.toBe(
      selectedLineColor(null),
    );
  });
});

describe("selectedClosedStopIds", () => {
  const stops = [{ id: "a" }, { id: "b" }, { id: "c" }];

  it("is undefined for an open route", () => {
    expect(selectedClosedStopIds({ closure: null, stops } as unknown as RouteDetail)).toBeUndefined();
  });

  it("covers every stop for a whole-route closure", () => {
    const ids = selectedClosedStopIds({ closure: { kind: "WHOLE_ROUTE" }, stops } as unknown as RouteDetail);
    expect([...(ids ?? [])]).toEqual(["a", "b", "c"]);
  });

  it("covers only the closed stretch for a partial closure", () => {
    const ids = selectedClosedStopIds({
      closure: { kind: "SEVERED", fromStopId: "a", toStopId: "b" },
      stops,
    } as unknown as RouteDetail);
    expect([...(ids ?? [])]).toEqual(["a", "b"]);
  });
});
