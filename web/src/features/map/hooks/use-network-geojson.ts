import { useEffect, useState } from "react";
import { fetchJson } from "@/features/map/lib/api";

/** The simplified route network, loaded once. Null until it arrives. */
export function useNetworkGeojson(): GeoJSON.FeatureCollection | null {
  const [geojson, setGeojson] = useState<GeoJSON.FeatureCollection | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetchJson<GeoJSON.FeatureCollection>("/api/geo/routes", controller.signal).then(
      (data) => {
        if (data && !controller.signal.aborted) setGeojson(data);
      },
    );
    return () => controller.abort();
  }, []);

  return geojson;
}
