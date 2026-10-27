import { create } from "zustand";
import { toggled } from "@/features/map/lib/toggle";
import type { DetailSource, MapTab } from "@/features/map/types/layout";
import type { OperatorCode } from "@/lib/operators";
import { useMapStore } from "@/stores/map-store";
import type { StopSearchResult } from "@/types/map";

interface Coordinates {
  lat: number;
  lon: number;
}

/**
 * Search / selection state of the public map's left panel. The selected
 * *route* lives in the shared map store (the console map reads it too); the
 * actions here keep the two in step so no component has to.
 */
interface ExploreState {
  tab: MapTab;
  query: string;
  detailSource: DetailSource | null;
  selectedStop: StopSearchResult | null;
  /** Bumped on every stop selection so the marker re-mounts and bounces. */
  stopBounceKey: number;
  /** Desktop sidebar collapse (the mobile sheet has its own snap points). */
  collapsed: boolean;
  /** Agency filter for search results; empty means all agencies. */
  operatorFilter: OperatorCode[];
  hoveredRouteId: string | null;
  myLocation: Coordinates | null;

  setTab: (tab: MapTab) => void;
  setQuery: (query: string) => void;
  /** Typing while a direct detail is open leaves the detail and starts a search. */
  typeQuery: (query: string) => void;
  setCollapsed: (collapsed: boolean) => void;
  toggleOperatorFilter: (code: OperatorCode) => void;
  setHoveredRouteId: (routeId: string | null) => void;
  setMyLocation: (coords: Coordinates) => void;
  openRoute: (routeId: string, source: DetailSource) => void;
  openStop: (stop: StopSearchResult, source: DetailSource) => void;
  /** Back from a route/stop detail to the results (or the bare map). */
  clearSelection: () => void;
}

export const useExploreStore = create<ExploreState>((set, get) => ({
  tab: "explore",
  query: "",
  detailSource: null,
  selectedStop: null,
  stopBounceKey: 0,
  collapsed: false,
  operatorFilter: [],
  hoveredRouteId: null,
  myLocation: null,

  setTab: (tab) => set({ tab }),
  setQuery: (query) => set({ query }),
  typeQuery: (query) => {
    set({ query });
    if (get().detailSource === "direct") leaveDetail();
  },
  setCollapsed: (collapsed) => set({ collapsed }),
  toggleOperatorFilter: (code) =>
    set((state) => ({ operatorFilter: toggled(state.operatorFilter, code) })),
  setHoveredRouteId: (hoveredRouteId) => set({ hoveredRouteId }),
  setMyLocation: (myLocation) => set({ myLocation }),

  openRoute: (routeId, source) => {
    const map = useMapStore.getState();
    set({
      selectedStop: null,
      hoveredRouteId: null,
      detailSource: source,
      collapsed: false,
    });
    map.setSelectedRouteId(routeId);
    map.setSheetSnap("half");
  },

  openStop: (stop, source) => {
    const map = useMapStore.getState();
    map.setSelectedRouteId(null);
    set((state) => ({
      selectedStop: stop,
      detailSource: source,
      collapsed: false,
      stopBounceKey: state.stopBounceKey + 1,
    }));
    map.setSheetSnap("half");
  },

  clearSelection: () => {
    const wasDirect = get().detailSource === "direct";
    leaveDetail();
    if (wasDirect) set({ query: "" });
  },
}));

/** Drops the open route/stop detail; the search text is left to the caller. */
function leaveDetail() {
  useMapStore.getState().setSelectedRouteId(null);
  useExploreStore.setState({ selectedStop: null, detailSource: null });
}
