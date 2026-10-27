"use client";

import { useEffect, useState } from "react";
import type { RouteStop } from "@/features/console/types/console";

interface RouteStopOptions {
  stops: RouteStop[];
  loading: boolean;
}

/** The stops of a route, for the partial-closure range pickers. */
export function useRouteStopOptions(routeId: string, enabled: boolean): RouteStopOptions {
  const [stops, setStops] = useState<RouteStop[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setLoading(true);
    });
    fetch(`/api/routes/${routeId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { stops?: RouteStop[] } | null) => {
        if (!cancelled) setStops(data?.stops ?? []);
      })
      .catch(() => {
        if (!cancelled) setStops([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [routeId, enabled]);

  return { stops, loading };
}
