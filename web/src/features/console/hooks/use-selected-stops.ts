"use client";

import { useMemo } from "react";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import type { StopSearchResult } from "@/types/map";

/**
 * Stops of the selected route, for the direction the Stops tab is showing.
 * Selecting a route puts its calls on the map — an operator editing a stop
 * list needs to see where those stops actually are.
 */
export function useSelectedStops(): StopSearchResult[] {
  const detail = useRouteEditorStore((s) => s.detail);
  const directionId = useRouteEditorStore((s) => s.directionId);

  return useMemo(() => {
    if (!detail) return [];
    const rows = detail.stopsByDirection[directionId] ?? [];
    return rows.map((r) => ({ id: r.id, name: r.name, lat: r.lat, lon: r.lon }));
  }, [detail, directionId]);
}
