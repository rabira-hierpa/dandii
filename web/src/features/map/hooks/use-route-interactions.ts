import { useCallback, type RefObject } from "react";
import type { MapLayerMouseEvent, MapRef } from "react-map-gl/maplibre";
import { isOperatorHidden } from "@/features/map/lib/hover";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useMapStore } from "@/stores/map-store";

const ROUTES_LAYER_ID = "routes-all";

interface Params {
  mapRef: RefObject<MapRef | null>;
  /** While directions are drawn the network is inert. */
  hasDirections: boolean;
  onSelectRoute: (routeId: string) => void;
}

function setCursor(mapRef: RefObject<MapRef | null>, cursor: string) {
  const canvas = mapRef.current?.getCanvas();
  if (canvas) canvas.style.cursor = cursor;
}

/** The first rendered route line under the pointer whose layer is switched on. */
function visibleRouteIdAt(event: MapLayerMouseEvent): string | undefined {
  const { hiddenOperators } = useMapStore.getState();
  // Hidden lines are drawn at opacity 0 but are still hit-testable in MapLibre.
  const feature = event.features?.find(
    (f) =>
      f.layer.id === ROUTES_LAYER_ID &&
      !isOperatorHidden(hiddenOperators, f.properties?.operatorCode),
  );
  return feature?.properties?.routeId as string | undefined;
}

/** Click, hover and leave handlers for the route lines on the public map. */
export function useRouteInteractions({ mapRef, hasDirections, onSelectRoute }: Params) {
  const onClick = useCallback(
    (event: MapLayerMouseEvent) => {
      if (hasDirections) return;
      const routeId = visibleRouteIdAt(event);
      if (routeId) onSelectRoute(routeId);
    },
    [hasDirections, onSelectRoute],
  );

  const onMouseMove = useCallback(
    (event: MapLayerMouseEvent) => {
      if (useMapStore.getState().selectedRouteId || hasDirections) return;
      const routeId = visibleRouteIdAt(event);
      setCursor(mapRef, routeId ? "pointer" : "");
      const { hoveredRouteId, setHoveredRouteId } = useExploreStore.getState();
      if (routeId !== (hoveredRouteId ?? undefined)) setHoveredRouteId(routeId ?? null);
    },
    [mapRef, hasDirections],
  );

  const onMouseLeave = useCallback(() => {
    setCursor(mapRef, "");
    if (!useMapStore.getState().selectedRouteId) {
      useExploreStore.getState().setHoveredRouteId(null);
    }
  }, [mapRef]);

  return { onClick, onMouseMove, onMouseLeave };
}
