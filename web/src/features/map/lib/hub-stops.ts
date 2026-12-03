import type { StopSearchResult } from "@/types/map";

/** Turns the /api/geo/hub-stops FeatureCollection into stop records. */
export function hubStopsFromFeatures(
  collection: GeoJSON.FeatureCollection,
): StopSearchResult[] {
  return collection.features.map((feature) => {
    const [lon, lat] = (feature.geometry as GeoJSON.Point).coordinates;
    return {
      id: feature.properties?.stopId as string,
      name: feature.properties?.name as string,
      nameAm: (feature.properties?.nameAm as string | null) ?? null,
      lat,
      lon,
    };
  });
}
