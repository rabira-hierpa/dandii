import { useMemo } from "react";
import { useDirectionsStore } from "@/features/map/stores/directions-store";
import type { DirectionsEndpoints } from "@/features/map/types/directions";
import type { DirectRoute, TransferJourney } from "@/types/map";

interface DrawnJourney {
  selectedDirect: DirectRoute | null;
  selectedJourney: TransferJourney | null;
  endpoints: DirectionsEndpoints | null;
}

/** The directions result currently selected, resolved from its ids. */
export function useDrawnJourney(): DrawnJourney {
  const results = useDirectionsStore((s) => s.results);
  const selectedRouteId = useDirectionsStore((s) => s.selectedRouteId);
  const fallback = useDirectionsStore((s) => s.fallback);
  const selectedJourneyId = useDirectionsStore((s) => s.selectedJourneyId);
  const endpoints = useDirectionsStore((s) => s.endpoints);

  const selectedDirect = useMemo(
    () => results?.find((r) => r.routeId === selectedRouteId) ?? null,
    [results, selectedRouteId],
  );
  const selectedJourney = useMemo(
    () => fallback?.find((j) => j.id === selectedJourneyId) ?? null,
    [fallback, selectedJourneyId],
  );

  return useMemo(
    () => ({ selectedDirect, selectedJourney, endpoints }),
    [selectedDirect, selectedJourney, endpoints],
  );
}
