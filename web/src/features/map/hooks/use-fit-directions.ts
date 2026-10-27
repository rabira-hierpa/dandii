import { useEffect } from "react";
import { useDrawnJourney } from "@/features/map/hooks/use-drawn-journey";
import type { MapCamera } from "@/features/map/hooks/use-map-camera";
import { usePanelLayout } from "@/features/map/hooks/use-panel-layout";
import { directionsFitCoordinates } from "@/features/map/lib/directions-geojson";
import { useLibraryStore } from "@/features/map/stores/library-store";

const FIT_DURATION_MS = 700;

/** Keeps the selected journey and both endpoints in view as it, or the panel, changes. */
export function useFitDirections(camera: MapCamera) {
  const { selectedDirect, selectedJourney, endpoints } = useDrawnJourney();
  const layout = usePanelLayout();
  const libraryOpen = useLibraryStore((s) => s.open);
  const { fitCoordinates } = camera;

  useEffect(() => {
    const coordinates = directionsFitCoordinates({ selectedDirect, selectedJourney, endpoints });
    // layout and libraryOpen are read inside fitCoordinates; they are deps so a
    // panel resize refits the same journey.
    if (coordinates) fitCoordinates(coordinates, FIT_DURATION_MS);
  }, [selectedDirect, selectedJourney, endpoints, layout, libraryOpen, fitCoordinates]);
}
