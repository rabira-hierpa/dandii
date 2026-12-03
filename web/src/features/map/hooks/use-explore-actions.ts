import { useCallback, useMemo } from "react";
import type { MapCamera } from "@/features/map/hooks/use-map-camera";
import { isSearchQuery } from "@/features/map/lib/search";
import { routeHoverCache } from "@/features/map/lib/route-hover-cache";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useDirectionsStore } from "@/features/map/stores/directions-store";
import type { DetailSource, MapTab } from "@/features/map/types/layout";
import { ga } from "@/lib/gtag";
import { recordSearch } from "@/lib/recent-searches";
import { useMapStore } from "@/stores/map-store";
import type { StopSearchResult } from "@/types/map";

interface SelectOptions {
  fromSearch?: boolean;
}

interface Params {
  camera: MapCamera;
  operatorByRouteId: ReadonlyMap<string, string | null>;
}

const STOP_FOCUS_ZOOM = 15;
const LOCATE_FLY_MS = 900;

function sourceOf(options: SelectOptions): DetailSource {
  return options.fromSearch ? "search" : "direct";
}

/** Remembers the search text when a result is picked from it. */
function rememberSearch(options: SelectOptions) {
  const { query } = useExploreStore.getState();
  if (options.fromSearch && isSearchQuery(query)) recordSearch(query);
}

/**
 * User intents that touch several things at once: store updates, analytics,
 * the recent-searches list and the camera.
 */
export function useExploreActions({ camera, operatorByRouteId }: Params) {
  const { flyTo } = camera;

  const selectRoute = useCallback(
    (routeId: string, options: SelectOptions = {}) => {
      const explore = useExploreStore.getState();
      rememberSearch(options);
      ga.selectRoute(routeId, operatorByRouteId.get(routeId));
      explore.openRoute(routeId, sourceOf(options));
      if (options.fromSearch) return;
      // Label the box straight away from the hover cache; the detail fetch fills it later if absent.
      const origin = routeHoverCache.get(routeId)?.stops[0]?.name;
      if (origin) explore.setQuery(origin);
    },
    [operatorByRouteId],
  );

  const selectStop = useCallback(
    (stop: StopSearchResult, options: SelectOptions = {}) => {
      const explore = useExploreStore.getState();
      rememberSearch(options);
      ga.selectStop(stop.id);
      explore.openStop(stop, sourceOf(options));
      if (!options.fromSearch) explore.setQuery(stop.name);
      flyTo(stop, { zoom: STOP_FOCUS_ZOOM });
    },
    [flyTo],
  );

  const locate = useCallback(
    (coords: { lat: number; lon: number }) => {
      ga.useMyLocation();
      useExploreStore.getState().setMyLocation(coords);
      flyTo(coords, { zoom: STOP_FOCUS_ZOOM, duration: LOCATE_FLY_MS });
    },
    [flyTo],
  );

  const openDirectionsTo = useCallback((stop: StopSearchResult) => {
    useDirectionsStore.getState().setTo({ ...stop });
    useExploreStore.getState().setTab("directions");
    useMapStore.getState().setSheetSnap("half");
  }, []);

  /** Leaving directions for Explore also drops the planned journey. */
  const changeTab = useCallback((tab: MapTab) => {
    useExploreStore.getState().setTab(tab);
    if (tab === "explore") useDirectionsStore.getState().reset();
  }, []);

  return useMemo(
    () => ({ selectRoute, selectStop, locate, openDirectionsTo, changeTab }),
    [selectRoute, selectStop, locate, openDirectionsTo, changeTab],
  );
}

export type ExploreActions = ReturnType<typeof useExploreActions>;
