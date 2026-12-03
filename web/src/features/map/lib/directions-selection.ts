import { filterDirect, filterJourneys } from "@/features/map/lib/directions-filter";
import type { OperatorCode } from "@/lib/operators";
import type { DirectRoute, TransferJourney } from "@/types/map";

interface SelectionInput {
  results: DirectRoute[] | null;
  fallback: TransferJourney[] | null;
  operators: OperatorCode[];
  selectedRouteId: string | null;
  selectedJourneyId: string | null;
}

interface Selection {
  selectedRouteId: string | null;
  selectedJourneyId: string | null;
}

/**
 * Keeps a valid selection as the agency filter or the results change: if the
 * current pick is no longer visible, fall to the first visible direct route,
 * or, when there are none, the first visible transfer journey.
 */
export function ensureValidSelection(input: SelectionInput): Selection {
  const { selectedRouteId, selectedJourneyId } = input;
  const direct = filterDirect(input.results, input.operators);
  if (direct && direct.length > 0) {
    const stillVisible = direct.some((r) => r.routeId === selectedRouteId);
    return {
      selectedRouteId: stillVisible ? selectedRouteId : direct[0].routeId,
      selectedJourneyId,
    };
  }
  const journeys = filterJourneys(input.fallback, input.operators);
  if (journeys && journeys.length > 0) {
    const stillVisible = journeys.some((j) => j.id === selectedJourneyId);
    return {
      selectedRouteId,
      selectedJourneyId: stillVisible ? selectedJourneyId : journeys[0].id,
    };
  }
  return { selectedRouteId, selectedJourneyId };
}
