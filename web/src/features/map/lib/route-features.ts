import {
  closedWindow,
  splitShapeByClosureWindow,
  type ClosureRange,
} from "@/lib/closures";
import type { RouteDetail } from "@/types/map";

type RouteClosure = NonNullable<RouteDetail["closure"]>;

function wholeRoute(
  detail: RouteDetail,
  geometry: GeoJSON.LineString,
  closed: boolean,
): GeoJSON.Feature[] {
  return [
    {
      type: "Feature",
      geometry,
      properties: { routeId: detail.id, closed },
    },
  ];
}

/** The closed stretch's endpoints, or null when the closure names stops we don't have. */
function closureEnds(detail: RouteDetail, range: ClosureRange) {
  const seqById = new Map(detail.stops.map((s, i) => [s.id, i]));
  const window = closedWindow(range, seqById);
  const from = window ? detail.stops[window.start] : null;
  const to = window ? detail.stops[window.end] : null;
  return from && to ? { from, to } : null;
}

function rangeOf(closure: RouteClosure): ClosureRange | null {
  if (!closure.kind || closure.kind === "WHOLE_ROUTE") return null;
  return {
    kind: closure.kind,
    fromStopId: closure.fromStopId ?? null,
    toStopId: closure.toStopId ?? null,
  };
}

/**
 * Selected-route overlay as open + closed features, so only the disrupted
 * stretch gets the dashed style. Used when the network geo isn't loaded yet.
 */
export function selectedRouteFeaturesFromDetail(
  detail: RouteDetail,
): GeoJSON.Feature[] {
  const geometry = detail.geojson;
  if (!geometry) return [];

  const range = detail.closure ? rangeOf(detail.closure) : null;
  if (!range) return wholeRoute(detail, geometry, Boolean(detail.closure));

  const ends = closureEnds(detail, range);
  const split = ends
    ? splitShapeByClosureWindow(
        geometry.coordinates,
        { lat: ends.from.lat, lon: ends.from.lon },
        { lat: ends.to.lat, lon: ends.to.lon },
      )
    : null;
  if (!split) return wholeRoute(detail, geometry, true);

  const open: GeoJSON.Feature[] = split.open.map((coords, i) => ({
    type: "Feature",
    id: `${detail.id}:open:${i}`,
    geometry: { type: "LineString", coordinates: coords },
    properties: { routeId: detail.id, closed: false, segment: "open" },
  }));
  const closed: GeoJSON.Feature = {
    type: "Feature",
    id: `${detail.id}:closed`,
    geometry: { type: "LineString", coordinates: split.closed },
    properties: { routeId: detail.id, closed: true, segment: "closed" },
  };
  return [...open, closed];
}
