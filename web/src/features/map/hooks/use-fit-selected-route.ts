import { useEffect } from "react";
import type { MapCamera } from "@/features/map/hooks/use-map-camera";
import type { LngLat } from "@/features/map/lib/bounds";
import type { RouteDetail } from "@/types/map";

const FIT_DURATION_MS = 800;

/** Frames the selected route once its geometry has loaded. */
export function useFitSelectedRoute(camera: MapCamera, detail: RouteDetail | null) {
  const { fitCoordinates } = camera;
  useEffect(() => {
    const line = detail?.geojson?.coordinates;
    if (line?.length) fitCoordinates(line as LngLat[], FIT_DURATION_MS);
  }, [detail, fitCoordinates]);
}
