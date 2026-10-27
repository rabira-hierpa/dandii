import { useEffect } from "react";
import { useExploreStore } from "@/features/map/stores/explore-store";

/** Share link: open the route named by ?route=<id> on first load. */
export function useDeepLink() {
  useEffect(() => {
    const routeId = new URLSearchParams(window.location.search).get("route");
    if (routeId) useExploreStore.getState().openRoute(routeId, "direct");
  }, []);
}
