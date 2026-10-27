"use client";

import { useMemo } from "react";
import { Layer, Source } from "react-map-gl/maplibre";
import {
  ROUTE_HOVER_CASING_WIDTH,
  ROUTE_HOVER_LINE_WIDTH,
  ROUTE_LINE_COLOR,
  ROUTE_LINE_WIDTH,
} from "@/components/map-kit/map-style";
import { hoverFilter, routeOpacityExpression } from "@/features/map/lib/layer-style";
import { useMapStore } from "@/stores/map-store";

const ROUND = { "line-cap": "round", "line-join": "round" } as const;
const OPACITY_TRANSITION = { duration: 350, delay: 0 };

interface NetworkRoutesLayerProps {
  network: GeoJSON.FeatureCollection | null;
  visibleHoveredRouteId: string | null;
  /** Something is highlighted, so the rest of the network is faded back. */
  overlayActive: boolean;
}

/** Every route line, plus a white-cased highlight for the hovered one. */
export function NetworkRoutesLayer({
  network,
  visibleHoveredRouteId,
  overlayActive,
}: Readonly<NetworkRoutesLayerProps>) {
  const hiddenOperators = useMapStore((s) => s.hiddenOperators);
  const opacity = useMemo(
    () => routeOpacityExpression(hiddenOperators, overlayActive),
    [hiddenOperators, overlayActive],
  );
  if (!network) return null;

  const filter = hoverFilter(visibleHoveredRouteId);
  return (
    <Source id="routes" type="geojson" data={network}>
      <Layer
        id="routes-all"
        type="line"
        layout={ROUND}
        paint={{
          "line-color": ROUTE_LINE_COLOR,
          "line-width": ROUTE_LINE_WIDTH,
          "line-opacity": opacity,
          "line-opacity-transition": OPACITY_TRANSITION,
        }}
      />
      {/* Direct children of <Source>, not a fragment: react-map-gl injects `source` into them. */}
      {visibleHoveredRouteId ? (
        <Layer
          id="routes-hover-casing"
          type="line"
          filter={filter}
          layout={ROUND}
          paint={{ "line-color": "#FFFFFF", "line-width": ROUTE_HOVER_CASING_WIDTH, "line-opacity": 0.95 }}
        />
      ) : null}
      {visibleHoveredRouteId ? (
        <Layer
          id="routes-hover-line"
          type="line"
          filter={filter}
          layout={ROUND}
          paint={{ "line-color": ROUTE_LINE_COLOR, "line-width": ROUTE_HOVER_LINE_WIDTH, "line-opacity": 1 }}
        />
      ) : null}
    </Source>
  );
}
