import { useEffect, useState } from "react";
import { fetchJson } from "@/features/map/lib/api";
import type { RouteDetail } from "@/types/map";

interface LoadedDetail {
  routeId: string;
  detail: RouteDetail;
}

/**
 * Full detail for the selected route. Only returns a detail that belongs to
 * the current selection, so a slow response for a previous route never shows.
 */
export function useRouteDetail(selectedRouteId: string | null): RouteDetail | null {
  const [loaded, setLoaded] = useState<LoadedDetail | null>(null);

  useEffect(() => {
    if (!selectedRouteId) return;
    const controller = new AbortController();
    void fetchJson<RouteDetail>(`/api/routes/${selectedRouteId}`, controller.signal).then(
      (detail) => {
        // A response that arrives after the selection moved on must not overwrite the current one.
        if (detail && !controller.signal.aborted) setLoaded({ routeId: selectedRouteId, detail });
      },
    );
    return () => controller.abort();
  }, [selectedRouteId]);

  return selectedRouteId && loaded?.routeId === selectedRouteId ? loaded.detail : null;
}
