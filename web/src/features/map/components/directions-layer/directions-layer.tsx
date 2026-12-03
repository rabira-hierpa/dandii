"use client";

import { useMemo } from "react";
import type { FilterSpecification } from "maplibre-gl";
import { Layer, Source } from "react-map-gl/maplibre";
import { StopMarkersLayer } from "@/components/map-kit/stop-markers-layer";
import { useDrawnJourney } from "@/features/map/hooks/use-drawn-journey";
import { useHasDirections } from "@/features/map/hooks/use-has-directions";
import { buildDirectionsGeojson } from "@/features/map/lib/directions-geojson";

const ROUND = { "line-cap": "round", "line-join": "round" } as const;
const isKind = (kind: string): FilterSpecification => ["==", ["get", "kind"], kind];

/** The planned journey: ride line, dotted walk legs, and the board / alight stops. */
export function DirectionsLayer() {
  const journey = useDrawnJourney();
  const hasDirections = useHasDirections();
  const data = useMemo(() => buildDirectionsGeojson(journey), [journey]);
  const { selectedDirect } = journey;
  const showStops = Boolean(hasDirections && selectedDirect);

  return (
    <>
      {data && hasDirections && (
        <Source id="directions" type="geojson" data={data}>
          <Layer id="dir-transit-casing" type="line" filter={isKind("transit")} layout={ROUND} paint={{ "line-color": "#FFFFFF", "line-width": 9 }} />
          <Layer id="dir-transit" type="line" filter={isKind("transit")} layout={ROUND} paint={{ "line-color": ["get", "color"], "line-width": 5.5 }} />
          {/* Walk legs to the boarding stop / from the alighting stop. */}
          <Layer
            id="dir-walk"
            type="line"
            filter={isKind("walk")}
            layout={ROUND}
            paint={{ "line-color": "#5F6368", "line-width": 3, "line-dasharray": [0.3, 1.8] }}
          />
        </Source>
      )}
      <StopMarkersLayer
        id="dir-stops"
        stops={showStops && selectedDirect ? [selectedDirect.board, selectedDirect.alight] : []}
        variant="route"
        visible={showStops}
        onLine
      />
    </>
  );
}
