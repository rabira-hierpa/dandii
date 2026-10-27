import { useCallback, useMemo, type RefObject } from "react";
import type { MapRef } from "react-map-gl/maplibre";
import { boundsOf, fitPadding, type LngLat } from "@/features/map/lib/bounds";
import { readPanelLayout } from "@/features/map/hooks/use-panel-layout";
import { useLibraryStore } from "@/features/map/stores/library-store";

interface FlyOptions {
  zoom?: number;
  duration?: number;
}

const DEFAULT_ZOOM = 15;
const DEFAULT_FLY_MS = 800;

/** Imperative camera moves on the map behind `mapRef`. Padding follows the panel layout at call time. */
export function useMapCamera(mapRef: RefObject<MapRef | null>) {
  const flyTo = useCallback(
    (point: { lat: number; lon: number }, options: FlyOptions = {}) => {
      mapRef.current?.flyTo({
        center: [point.lon, point.lat],
        zoom: options.zoom ?? DEFAULT_ZOOM,
        duration: options.duration ?? DEFAULT_FLY_MS,
      });
    },
    [mapRef],
  );

  const fitCoordinates = useCallback((coordinates: LngLat[], duration: number) => {
    mapRef.current?.fitBounds(boundsOf(coordinates), {
      padding: fitPadding(readPanelLayout(), useLibraryStore.getState().open),
      duration,
    });
  }, [mapRef]);

  return useMemo(() => ({ flyTo, fitCoordinates }), [flyTo, fitCoordinates]);
}

export type MapCamera = ReturnType<typeof useMapCamera>;
