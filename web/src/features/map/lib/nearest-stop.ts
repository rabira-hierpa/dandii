export interface NearestStop {
  id: string;
  name: string;
  nameAm: string | null;
  lat: number;
  lon: number;
}

/** Squared distance with longitude scaled by latitude (fine at city scale). */
function approxDistanceSq(lat: number, lon: number, fromLat: number, fromLon: number) {
  const dLat = lat - fromLat;
  const dLon = (lon - fromLon) * Math.cos((fromLat * Math.PI) / 180);
  return dLat * dLat + dLon * dLon;
}

function toNearestStop(feature: GeoJSON.Feature): NearestStop {
  const [lon, lat] = (feature.geometry as GeoJSON.Point).coordinates;
  return {
    id: feature.properties?.stopId as string,
    name: feature.properties?.name as string,
    nameAm: (feature.properties?.nameAm as string | null) ?? null,
    lat,
    lon,
  };
}

/** The stop in `features` closest to the given position, or null for an empty list. */
export function nearestStopTo(
  features: GeoJSON.Feature[],
  latitude: number,
  longitude: number,
): NearestStop | null {
  let nearest: GeoJSON.Feature | null = null;
  let best = Infinity;
  for (const feature of features) {
    const [lon, lat] = (feature.geometry as GeoJSON.Point).coordinates;
    const d = approxDistanceSq(lat, lon, latitude, longitude);
    if (d < best) {
      best = d;
      nearest = feature;
    }
  }
  return nearest ? toNearestStop(nearest) : null;
}
