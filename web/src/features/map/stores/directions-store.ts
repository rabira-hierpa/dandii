import { create } from "zustand";
import { ensureValidSelection } from "@/features/map/lib/directions-selection";
import { toggled } from "@/features/map/lib/toggle";
import type {
  DirectionsEndpoint,
  DirectionsEndpoints,
} from "@/features/map/types/directions";
import type { OperatorCode } from "@/lib/operators";
import type { DirectRoute, TransferJourney } from "@/types/map";

interface PlannedJourneys {
  direct: DirectRoute[];
  fallback: TransferJourney[];
  endpoints: DirectionsEndpoints;
}

/**
 * Directions planner state. It is a store, not component state, because the
 * panel renders twice (mobile sheet and desktop panel) and the map reads the
 * selected result to draw it.
 */
interface DirectionsState {
  from: DirectionsEndpoint | null;
  to: DirectionsEndpoint | null;
  results: DirectRoute[] | null;
  fallback: TransferJourney[] | null;
  selectedRouteId: string | null;
  selectedJourneyId: string | null;
  /** Agency filter applied client-side over the ranked results. */
  operators: OperatorCode[];
  /** The from/to the current results were planned for. */
  endpoints: DirectionsEndpoints | null;

  setFrom: (stop: DirectionsEndpoint | null) => void;
  setTo: (stop: DirectionsEndpoint | null) => void;
  swap: () => void;
  selectRoute: (routeId: string) => void;
  selectJourney: (journeyId: string) => void;
  toggleOperator: (code: OperatorCode) => void;
  startPlanning: () => void;
  receive: (planned: PlannedJourneys) => void;
  /** Leaves directions mode; the chosen from/to are kept for next time. */
  reset: () => void;
}

type PlanState = Pick<
  DirectionsState,
  | "results"
  | "fallback"
  | "selectedRouteId"
  | "selectedJourneyId"
  | "operators"
  | "endpoints"
>;

/** A fresh object each time so the `operators` array is never shared. */
function emptyPlan(): PlanState {
  return {
    results: null,
    fallback: null,
    selectedRouteId: null,
    selectedJourneyId: null,
    operators: [],
    endpoints: null,
  };
}

export const useDirectionsStore = create<DirectionsState>((set) => ({
  from: null,
  to: null,
  ...emptyPlan(),

  setFrom: (from) => set({ from }),
  setTo: (to) => set({ to }),
  swap: () => set((state) => ({ from: state.to, to: state.from })),
  selectRoute: (selectedRouteId) => set({ selectedRouteId }),
  selectJourney: (selectedJourneyId) => set({ selectedJourneyId }),

  toggleOperator: (code) =>
    set((state) => {
      const operators = toggled(state.operators, code);
      return { operators, ...ensureValidSelection({ ...state, operators }) };
    }),

  startPlanning: () => set({ results: null, fallback: null }),

  receive: ({ direct, fallback, endpoints }) =>
    set((state) => {
      // A fresh plan starts from the top result, not the previous pick.
      const fresh = { ...state, results: direct, fallback, selectedRouteId: null, selectedJourneyId: null };
      return { results: direct, fallback, endpoints, ...ensureValidSelection(fresh) };
    }),

  reset: () => set(emptyPlan()),
}));
