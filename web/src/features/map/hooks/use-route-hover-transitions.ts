import { useEffect, type RefObject } from "react";
import type { MapRef } from "react-map-gl/maplibre";
import { applyRouteHoverTransitions } from "@/components/map-kit/map-style";
import type { RouteHoverPreview } from "@/types/map";

/** Re-applies the hover line transitions whenever the hover or its preview changes. */
export function useRouteHoverTransitions(
  mapRef: RefObject<MapRef | null>,
  hoveredRouteId: string | null,
  hoverPreview: RouteHoverPreview | null,
) {
  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map || !hoveredRouteId) return;
    const apply = () => applyRouteHoverTransitions(map);
    if (map.isStyleLoaded()) apply();
    else map.once("idle", apply);
  }, [mapRef, hoveredRouteId, hoverPreview]);
}
