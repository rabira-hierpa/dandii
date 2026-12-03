// @vitest-environment jsdom
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import type { FilterSpecification } from "maplibre-gl";

/**
 * react-map-gl injects `source` into the DIRECT children of <Source> only. A
 * fragment or wrapper component would leave the layers with no source and
 * MapLibre throws "missing required property source". jsdom can't run MapLibre,
 * so the stand-in records what <Source> was handed as children.
 */
const seen: { layerIds: string[]; directChildrenAreLayers: boolean } = {
  layerIds: [],
  directChildrenAreLayers: false,
};

vi.mock("react-map-gl/maplibre", () => {
  function Layer() {
    return null;
  }
  function Source({ children }: { children: ReactNode }) {
    const kids = Children.toArray(children).filter(isValidElement) as ReactElement<{ id: string }>[];
    seen.layerIds = kids.map((k) => k.props.id);
    seen.directChildrenAreLayers = kids.every((k) => k.type === Layer);
    return null;
  }
  return { Layer, Source };
});

const { NetworkRoutesLayers } = await import("./network-routes-layers");

const FILTER: FilterSpecification = ["==", ["get", "routeId"], "x"];
const GEOJSON: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

function renderLayers(hoverRouteId: string | null, selectedRouteId: string | null) {
  render(
    <NetworkRoutesLayers
      geojson={GEOJSON}
      routeOpacity={0.75}
      closedRouteOpacity={0.9}
      hoverRouteId={hoverRouteId}
      hoverFilter={FILTER}
      selectedRouteId={selectedRouteId}
      drawing={false}
    />,
  );
}

afterEach(cleanup);

describe("NetworkRoutesLayers", () => {
  it("draws only the base layers when nothing is hovered or selected", () => {
    renderLayers(null, null);
    expect(seen.layerIds).toEqual(["routes-open", "routes-closed"]);
  });

  it("adds hover and selection layers, all as direct children of the source", () => {
    renderLayers("r1", "r2");
    expect(seen.layerIds).toEqual([
      "routes-open",
      "routes-closed",
      "routes-hover-casing",
      "routes-hover-line",
      "routes-selected-open",
      "routes-selected-closed",
    ]);
    expect(seen.directChildrenAreLayers).toBe(true);
  });
});
