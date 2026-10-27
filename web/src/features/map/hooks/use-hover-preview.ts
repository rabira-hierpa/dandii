import { useEffect, useState } from "react";
import { fetchJson } from "@/features/map/lib/api";
import { HOVER_FETCH_DELAY_MS } from "@/features/map/lib/search";
import { routeHoverCache } from "@/features/map/lib/route-hover-cache";
import type { RouteHoverPreview } from "@/types/map";

interface FetchedPreview {
  routeId: string;
  data: RouteHoverPreview;
}

/** Stop list + full geometry for the hovered route, cached for the session. */
export function useHoverPreview(hoverId: string | null): RouteHoverPreview | null {
  const [fetched, setFetched] = useState<FetchedPreview | null>(null);

  useEffect(() => {
    if (!hoverId || routeHoverCache.has(hoverId)) return;
    const controller = new AbortController();
    // Brief delay so sweeping the cursor across the map doesn't fire a request per line.
    const handle = setTimeout(async () => {
      const data = await fetchJson<RouteHoverPreview>(
        `/api/routes/${hoverId}/hover`,
        controller.signal,
      );
      if (!data || controller.signal.aborted) return;
      routeHoverCache.set(hoverId, data);
      setFetched({ routeId: hoverId, data });
    }, HOVER_FETCH_DELAY_MS);
    return () => {
      clearTimeout(handle);
      controller.abort();
    };
  }, [hoverId]);

  if (!hoverId) return null;
  return routeHoverCache.get(hoverId) ?? (fetched?.routeId === hoverId ? fetched.data : null);
}
