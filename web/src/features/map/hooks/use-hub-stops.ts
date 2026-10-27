import { useEffect, useState } from "react";
import { fetchJson } from "@/features/map/lib/api";
import { hubStopsFromFeatures } from "@/features/map/lib/hub-stops";
import type { StopSearchResult } from "@/types/map";

/** Major interchange stops shown on the bare map. */
export function useHubStops(): StopSearchResult[] {
  const [hubStops, setHubStops] = useState<StopSearchResult[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    void fetchJson<GeoJSON.FeatureCollection>("/api/geo/hub-stops", controller.signal).then(
      (data) => {
        if (data && !controller.signal.aborted) setHubStops(hubStopsFromFeatures(data));
      },
    );
    return () => controller.abort();
  }, []);

  return hubStops;
}
