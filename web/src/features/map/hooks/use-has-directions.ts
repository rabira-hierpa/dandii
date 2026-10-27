import { useDirectionsStore } from "@/features/map/stores/directions-store";
import { useExploreStore } from "@/features/map/stores/explore-store";

/** True while a planned journey is on screen (results exist and the tab is Directions). */
export function useHasDirections(): boolean {
  const hasResults = useDirectionsStore((s) => s.results !== null);
  const tab = useExploreStore((s) => s.tab);
  return hasResults && tab === "directions";
}
