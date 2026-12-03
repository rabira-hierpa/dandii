"use client";

import { RouteSheet } from "@/features/map/components/route-sheet";
import { StopCard } from "@/features/map/components/stop-card";
import { useMapView } from "@/features/map/context/map-view-context";
import { useExploreStore } from "@/features/map/stores/explore-store";

/** The open route (sheet) or, failing that, the open stop (card). */
export function SelectionDetail() {
  const { detail, signedIn, isSaved, toggleSave, actions } = useMapView();
  const selectedStop = useExploreStore((s) => s.selectedStop);
  const clearSelection = useExploreStore((s) => s.clearSelection);

  if (detail) {
    return (
      <RouteSheet
        detail={detail}
        onClose={clearSelection}
        signedIn={signedIn}
        isSaved={isSaved(detail.id)}
        onToggleSave={() => toggleSave(detail.id)}
        selectedRoute={{ id: detail.id, shortName: detail.shortName }}
      />
    );
  }
  if (selectedStop) {
    return <StopCard stop={selectedStop} onDirections={actions.openDirectionsTo} />;
  }
  return null;
}
