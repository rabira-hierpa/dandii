"use client";

import { Layer, Source } from "react-map-gl/maplibre";
import type { FilterSpecification } from "maplibre-gl";
import {
  ROUTE_HOVER_CASING_WIDTH,
  ROUTE_HOVER_LINE_WIDTH,
  ROUTE_LINE_COLOR,
  ROUTE_LINE_WIDTH,
} from "@/components/map-kit/map-style";
import { CLOSED_ROUTE_COLOR } from "@/lib/operators";

const LINE_SHAPE = { "line-cap": "round", "line-join": "round" } as const;
const SELECTED_LINE_WIDTH = 5;

interface NetworkRoutesLayersProps {
  geojson: GeoJSON.FeatureCollection;
  routeOpacity: number;
  closedRouteOpacity: number;
  hoverRouteId: string | null;
  hoverFilter: FilterSpecification;
  selectedRouteId: string | null;
  drawing: boolean;
}

/**
 * Every layer is a direct child of `<Source>`: react-map-gl injects `source`
 * only into direct children, so a fragment or wrapper component here would
 * leave the layers with no source.
 */
export function NetworkRoutesLayers({
  geojson,
  routeOpacity,
  closedRouteOpacity,
  hoverRouteId,
  hoverFilter,
  selectedRouteId,
  drawing,
}: Readonly<NetworkRoutesLayersProps>) {
  return (
    <Source id="routes" type="geojson" data={geojson}>
      <Layer
        id="routes-open"
        type="line"
        filter={["!=", ["get", "closed"], true]}
        layout={LINE_SHAPE}
        paint={{
          "line-color": ROUTE_LINE_COLOR,
          "line-width": ROUTE_LINE_WIDTH,
          "line-opacity": routeOpacity,
          "line-opacity-transition": { duration: 350, delay: 0 },
        }}
      />
      <Layer
        id="routes-closed"
        type="line"
        filter={["==", ["get", "closed"], true]}
        paint={{
          "line-color": CLOSED_ROUTE_COLOR,
          "line-width": ROUTE_LINE_WIDTH,
          "line-opacity": closedRouteOpacity,
          "line-opacity-transition": { duration: 350, delay: 0 },
          "line-dasharray": [2, 1.5],
        }}
      />
      {hoverRouteId && (
        <Layer
          id="routes-hover-casing"
          type="line"
          filter={hoverFilter}
          layout={LINE_SHAPE}
          paint={{
            "line-color": "#FFFFFF",
            "line-width": ROUTE_HOVER_CASING_WIDTH,
            "line-opacity": 0.95,
          }}
        />
      )}
      {hoverRouteId && (
        <Layer
          id="routes-hover-line"
          type="line"
          filter={hoverFilter}
          layout={LINE_SHAPE}
          paint={{
            "line-color": ROUTE_LINE_COLOR,
            "line-width": ROUTE_HOVER_LINE_WIDTH,
            "line-opacity": 1,
          }}
        />
      )}
      {selectedRouteId && (
        <Layer
          id="routes-selected-open"
          type="line"
          filter={[
            "all",
            ["==", ["get", "routeId"], selectedRouteId],
            ["!=", ["get", "closed"], true],
          ]}
          layout={LINE_SHAPE}
          paint={{
            "line-color": "#1C2321",
            "line-width": SELECTED_LINE_WIDTH,
            // Dimmed while drawing: the old line is a reference to trace, not
            // the thing being edited.
            "line-opacity": drawing ? 0.25 : 0.9,
          }}
        />
      )}
      {selectedRouteId && (
        <Layer
          id="routes-selected-closed"
          type="line"
          filter={[
            "all",
            ["==", ["get", "routeId"], selectedRouteId],
            ["==", ["get", "closed"], true],
          ]}
          layout={LINE_SHAPE}
          paint={{
            "line-color": CLOSED_ROUTE_COLOR,
            "line-width": SELECTED_LINE_WIDTH,
            "line-opacity": 0.95,
            "line-dasharray": [2, 1.5],
          }}
        />
      )}
    </Source>
  );
}
