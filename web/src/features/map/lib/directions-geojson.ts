import type { LngLat } from "@/features/map/lib/bounds";
import type { DirectionsEndpoints } from "@/features/map/types/directions";
import type { DirectRoute, TransferJourney } from "@/types/map";

const TRANSIT_FALLBACK_COLOR = "#1A73E8";

interface DrawnJourney {
  selectedDirect: DirectRoute | null;
  selectedJourney: TransferJourney | null;
  endpoints: DirectionsEndpoints | null;
}

function walkLeg(a: LngLat, b: LngLat): GeoJSON.Feature {
  return {
    type: "Feature",
    geometry: { type: "LineString", coordinates: [a, b] },
    properties: { kind: "walk" },
  };
}

function directFeatures(
  direct: DirectRoute,
  { from, to }: DirectionsEndpoints,
): GeoJSON.Feature[] {
  return [
    {
      type: "Feature",
      geometry: direct.shape,
      properties: {
        kind: "transit",
        color: direct.operator?.color ?? TRANSIT_FALLBACK_COLOR,
      },
    },
    walkLeg([from.lon, from.lat], [direct.board.lon, direct.board.lat]),
    walkLeg([direct.alight.lon, direct.alight.lat], [to.lon, to.lat]),
  ];
}

function journeyFeatures(journey: TransferJourney): GeoJSON.Feature[] {
  return journey.legs.map((leg) => ({
    type: "Feature",
    geometry: leg.shape,
    properties:
      leg.mode === "WALK"
        ? { kind: "walk" }
        : { kind: "transit", color: leg.operator?.color ?? TRANSIT_FALLBACK_COLOR },
  }));
}

/**
 * The drawn journey. A direct route is its ride line plus two walk legs; a
 * transfer journey is each OTP leg (transit coloured by operator, walk dotted).
 */
export function buildDirectionsGeojson({
  selectedDirect,
  selectedJourney,
  endpoints,
}: DrawnJourney): GeoJSON.FeatureCollection | null {
  if (selectedDirect && endpoints) {
    return {
      type: "FeatureCollection",
      features: directFeatures(selectedDirect, endpoints),
    };
  }
  if (selectedJourney) {
    return { type: "FeatureCollection", features: journeyFeatures(selectedJourney) };
  }
  return null;
}

/** Every coordinate the camera must keep in view for the drawn journey. */
export function directionsFitCoordinates({
  selectedDirect,
  selectedJourney,
  endpoints,
}: DrawnJourney): LngLat[] | null {
  if (!endpoints) return null;
  let line: LngLat[];
  if (selectedDirect) line = [...(selectedDirect.shape.coordinates as LngLat[])];
  else if (selectedJourney) {
    line = selectedJourney.legs.flatMap((leg) => leg.shape.coordinates as LngLat[]);
  } else return null;
  return [
    ...line,
    [endpoints.from.lon, endpoints.from.lat],
    [endpoints.to.lon, endpoints.to.lat],
  ];
}
