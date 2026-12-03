"use client";

import { Layer, Source } from "react-map-gl/maplibre";
import { CLOSED_ROUTE_COLOR } from "@/lib/operators";

const ROUND = { "line-cap": "round", "line-join": "round" } as const;
const LINE_WIDTH = 4.5;

interface SelectedRouteLayerProps {
  data: GeoJSON.FeatureCollection | null;
  color: string;
}

/** The selected route over the faded network; the closed stretch is dashed. */
export function SelectedRouteLayer({ data, color }: Readonly<SelectedRouteLayerProps>) {
  if (!data) return null;
  return (
    <Source id="selected-route" type="geojson" data={data}>
      <Layer id="selected-route-casing" type="line" layout={ROUND} paint={{ "line-color": "#FFFFFF", "line-width": 8 }} />
      <Layer
        id="selected-route-open"
        type="line"
        filter={["!=", ["get", "closed"], true]}
        layout={ROUND}
        paint={{ "line-color": color, "line-width": LINE_WIDTH }}
      />
      <Layer
        id="selected-route-closed"
        type="line"
        filter={["==", ["get", "closed"], true]}
        layout={ROUND}
        paint={{ "line-color": CLOSED_ROUTE_COLOR, "line-width": LINE_WIDTH, "line-dasharray": [2, 1.5] }}
      />
    </Source>
  );
}
