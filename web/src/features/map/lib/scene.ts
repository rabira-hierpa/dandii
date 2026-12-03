import { closedStopIds } from "@/lib/closures";
import { OPERATOR_META } from "@/lib/operators";
import { selectedRouteFeaturesFromDetail } from "@/features/map/lib/route-features";
import type { MapTab } from "@/features/map/types/layout";
import type { RouteDetail } from "@/types/map";

const DEFAULT_LINE_COLOR = "#15803D";
const DEFAULT_OPERATOR = "SHEGER";

interface SceneInput {
  tab: MapTab;
  selectedRouteId: string | null;
  hasDirections: boolean;
  visibleHoveredRouteId: string | null;
  hoverStopCount: number;
  detailStopCount: number;
  hasDetail: boolean;
}

interface SceneVisibility {
  showHubStops: boolean;
  showHoverStops: boolean;
  showSelectedStops: boolean;
  /** Something is highlighted, so the rest of the network is faded back. */
  overlayActive: boolean;
}

export function deriveVisibility(input: SceneInput): SceneVisibility {
  const { selectedRouteId, hasDirections, visibleHoveredRouteId } = input;
  return {
    showHubStops:
      input.tab === "explore" &&
      !selectedRouteId &&
      !hasDirections &&
      !visibleHoveredRouteId,
    showHoverStops: Boolean(
      visibleHoveredRouteId && input.hoverStopCount > 0 && !selectedRouteId,
    ),
    showSelectedStops: Boolean(
      selectedRouteId && input.detailStopCount > 0 && !hasDirections,
    ),
    overlayActive: Boolean(
      visibleHoveredRouteId || input.hasDetail || hasDirections,
    ),
  };
}

/**
 * The selected route as open + closed features. Prefers the already-loaded
 * network geometry (it carries the closed/open split) over re-deriving it.
 */
export function selectedRouteGeojson(
  selectedRouteId: string | null,
  network: GeoJSON.FeatureCollection | null,
  detail: RouteDetail | null,
): GeoJSON.FeatureCollection | null {
  if (!selectedRouteId) return null;

  const fromNetwork = (network?.features ?? []).filter(
    (f) => f.properties?.routeId === selectedRouteId,
  );
  if (fromNetwork.length > 0) {
    return { type: "FeatureCollection", features: fromNetwork };
  }
  if (!detail?.geojson) return null;
  return {
    type: "FeatureCollection",
    features: selectedRouteFeaturesFromDetail(detail),
  };
}

export function selectedLineColor(detail: RouteDetail | null): string {
  return (
    OPERATOR_META[detail?.operator?.code ?? DEFAULT_OPERATOR]?.color ??
    DEFAULT_LINE_COLOR
  );
}

/** Stop ids inside the closed stretch, or undefined when the route is open. */
export function selectedClosedStopIds(
  detail: RouteDetail | null,
): Set<string> | undefined {
  if (!detail?.closure) return undefined;
  return closedStopIds(
    {
      kind: detail.closure.kind ?? "WHOLE_ROUTE",
      fromStopId: detail.closure.fromStopId ?? null,
      toStopId: detail.closure.toStopId ?? null,
    },
    detail.stops,
  );
}
