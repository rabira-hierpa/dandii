"use client";

import { useLocale } from "next-intl";
import { BlueDotMarker } from "@/features/map/components/markers";
import type { MapCamera } from "@/features/map/hooks/use-map-camera";
import { useDrawnJourney } from "@/features/map/hooks/use-drawn-journey";
import { useHasDirections } from "@/features/map/hooks/use-has-directions";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { localizedStopName } from "@/lib/stop-i18n";
import type { StopSearchResult } from "@/types/map";

const ENDPOINT_FOCUS_MS = 600;
const DESTINATION_COLOR = "#D93025";

interface MapMarkersProps {
  camera: MapCamera;
  onSelectStop: (stop: StopSearchResult) => void;
}

/** Journey endpoints (the blue-dot system), the selected stop, and the user's location. */
export function MapMarkers({ camera, onSelectStop }: Readonly<MapMarkersProps>) {
  const locale = useLocale();
  const { endpoints } = useDrawnJourney();
  const hasDirections = useHasDirections();
  const selectedStop = useExploreStore((s) => s.selectedStop);
  const stopBounceKey = useExploreStore((s) => s.stopBounceKey);
  const myLocation = useExploreStore((s) => s.myLocation);

  return (
    <>
      {endpoints && hasDirections && (
        <>
          <BlueDotMarker
            longitude={endpoints.from.lon}
            latitude={endpoints.from.lat}
            label={localizedStopName(endpoints.from, locale)}
            pulse
            onClick={() => camera.flyTo(endpoints.from, { duration: ENDPOINT_FOCUS_MS })}
          />
          <BlueDotMarker
            longitude={endpoints.to.lon}
            latitude={endpoints.to.lat}
            label={localizedStopName(endpoints.to, locale)}
            color={DESTINATION_COLOR}
            onClick={() => camera.flyTo(endpoints.to, { duration: ENDPOINT_FOCUS_MS })}
          />
        </>
      )}
      {selectedStop && !hasDirections && (
        <BlueDotMarker
          key={stopBounceKey}
          longitude={selectedStop.lon}
          latitude={selectedStop.lat}
          label={localizedStopName(selectedStop, locale)}
          bounce
          onClick={() => onSelectStop(selectedStop)}
        />
      )}
      {myLocation && (
        <BlueDotMarker longitude={myLocation.lon} latitude={myLocation.lat} label="Your location" pulse />
      )}
    </>
  );
}
