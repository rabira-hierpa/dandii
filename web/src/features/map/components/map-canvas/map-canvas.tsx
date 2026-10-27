"use client";

import { useMemo, type RefObject } from "react";
import MapGl, { type MapRef } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { ADDIS_CENTER, BASEMAP_STYLE } from "@/components/map-kit/map-style";
import { StopMarkersLayer } from "@/components/map-kit/stop-markers-layer";
import { DirectionsLayer } from "@/features/map/components/directions-layer";
import { MapMarkers } from "@/features/map/components/map-markers";
import { NetworkRoutesLayer } from "@/features/map/components/network-routes-layer";
import { SelectedRouteLayer } from "@/features/map/components/selected-route-layer";
import type { MapCamera } from "@/features/map/hooks/use-map-camera";
import { useHasDirections } from "@/features/map/hooks/use-has-directions";
import { useRouteHoverTransitions } from "@/features/map/hooks/use-route-hover-transitions";
import { useRouteInteractions } from "@/features/map/hooks/use-route-interactions";
import {
  deriveVisibility,
  selectedClosedStopIds,
  selectedLineColor,
  selectedRouteGeojson,
} from "@/features/map/lib/scene";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useMapStore } from "@/stores/map-store";
import type { RouteDetail, RouteHoverPreview, StopSearchResult } from "@/types/map";

const INITIAL_ZOOM = 11.5;
const INTERACTIVE_LAYERS = ["routes-all"];
const FILL = { width: "100%", height: "100%" };
const CANVAS_ATTRIBUTES = { preserveDrawingBuffer: true };

interface MapCanvasProps {
  mapRef: RefObject<MapRef | null>;
  camera: MapCamera;
  network: GeoJSON.FeatureCollection | null;
  hubStops: StopSearchResult[];
  detail: RouteDetail | null;
  hoverPreview: RouteHoverPreview | null;
  visibleHoveredRouteId: string | null;
  onSelectRoute: (routeId: string) => void;
  onSelectStop: (stop: StopSearchResult) => void;
}

/** The MapLibre canvas with every layer the public map draws, in paint order. */
export function MapCanvas({
  mapRef,
  camera,
  network,
  hubStops,
  detail,
  hoverPreview,
  visibleHoveredRouteId,
  onSelectRoute,
  onSelectStop,
}: Readonly<MapCanvasProps>) {
  const tab = useExploreStore((s) => s.tab);
  const hoveredRouteId = useExploreStore((s) => s.hoveredRouteId);
  const selectedRouteId = useMapStore((s) => s.selectedRouteId);
  const hasDirections = useHasDirections();

  const interactions = useRouteInteractions({ mapRef, hasDirections, onSelectRoute });
  useRouteHoverTransitions(mapRef, hoveredRouteId, hoverPreview);

  const visibility = deriveVisibility({
    tab,
    selectedRouteId,
    hasDirections,
    visibleHoveredRouteId,
    hoverStopCount: hoverPreview?.stops.length ?? 0,
    detailStopCount: detail?.stops.length ?? 0,
    hasDetail: Boolean(detail),
  });
  const selectedGeojson = useMemo(
    () => (hasDirections ? null : selectedRouteGeojson(selectedRouteId, network, detail)),
    [hasDirections, selectedRouteId, network, detail],
  );
  const closedStopIds = useMemo(() => selectedClosedStopIds(detail), [detail]);

  return (
    <MapGl
      ref={mapRef}
      initialViewState={{ ...ADDIS_CENTER, zoom: INITIAL_ZOOM }}
      mapStyle={BASEMAP_STYLE}
      canvasContextAttributes={CANVAS_ATTRIBUTES}
      interactiveLayerIds={INTERACTIVE_LAYERS}
      onClick={interactions.onClick}
      onMouseMove={interactions.onMouseMove}
      onMouseLeave={interactions.onMouseLeave}
      style={FILL}
    >
      <NetworkRoutesLayer
        network={network}
        visibleHoveredRouteId={visibleHoveredRouteId}
        overlayActive={visibility.overlayActive}
      />
      <StopMarkersLayer id="hub-stops" stops={hubStops} variant="hub" visible={visibility.showHubStops} />
      <SelectedRouteLayer data={selectedGeojson} color={selectedLineColor(detail)} />
      <StopMarkersLayer
        id="hover-stops"
        stops={hoverPreview?.stops ?? []}
        variant="route"
        visible={visibility.showHoverStops}
        onLine
      />
      <StopMarkersLayer
        id="selected-stops"
        stops={detail?.stops ?? []}
        variant="route"
        visible={visibility.showSelectedStops}
        onLine
        closedStopIds={closedStopIds}
      />
      <DirectionsLayer />
      <MapMarkers camera={camera} onSelectStop={onSelectStop} />
    </MapGl>
  );
}
