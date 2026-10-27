import { useEffect } from "react";
import { useLocale } from "next-intl";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { localizedStopName } from "@/lib/stop-i18n";
import type { RouteDetail } from "@/types/map";

/**
 * State C: when a route is opened directly (map click, saved route, deep
 * link), label the search box with its origin stop, as Maps does for a POI.
 */
export function useDirectOpenLabel(detail: RouteDetail | null) {
  const locale = useLocale();
  useEffect(() => {
    const origin = detail?.stops[0];
    const { detailSource, setQuery } = useExploreStore.getState();
    if (origin && detailSource === "direct") setQuery(localizedStopName(origin, locale));
  }, [detail, locale]);
}
