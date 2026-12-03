"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * The console asks for both directions — operators edit each line separately,
 * so unlike the rider map this shows the outbound and inbound shapes as
 * distinct features (GTFS-X does the same).
 */
function fetchRouteGeojson(): Promise<GeoJSON.FeatureCollection> {
  return fetch(`/api/console/geo/routes?t=${Date.now()}`, {
    cache: "no-store",
  }).then((res) => res.json() as Promise<GeoJSON.FeatureCollection>);
}

interface NetworkGeojson {
  geojson: GeoJSON.FeatureCollection | null;
  /** Refetch the geometry. Edits change what is drawn (a colour, a stop order). */
  reload: () => void;
}

export function useNetworkGeojson(): NetworkGeojson {
  const [geojson, setGeojson] = useState<GeoJSON.FeatureCollection | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchRouteGeojson()
      .then((data) => {
        if (!cancelled) setGeojson(data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  // router.refresh() can't help here: the geojson lives in client state from a
  // fetch, not in a server component.
  const reload = useCallback(() => {
    fetchRouteGeojson()
      .then(setGeojson)
      .catch(() => undefined);
  }, []);

  return { geojson, reload };
}
