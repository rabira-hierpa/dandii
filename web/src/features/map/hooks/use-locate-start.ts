import { useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { fetchJson } from "@/features/map/lib/api";
import { nearestStopTo } from "@/features/map/lib/nearest-stop";
import { useDirectionsStore } from "@/features/map/stores/directions-store";
import { localizedStopName } from "@/lib/stop-i18n";

/** Returns a function that sets the journey start to the stop nearest the user. */
export function useLocateStart() {
  const tMap = useTranslations("map");
  const locale = useLocale();

  return useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      const stops = await fetchJson<GeoJSON.FeatureCollection>("/api/geo/stops");
      const nearest = stops && nearestStopTo(stops.features, coords.latitude, coords.longitude);
      // Silent when nothing is found; the user can still pick a start manually.
      if (!nearest) return;
      useDirectionsStore.getState().setFrom({
        id: nearest.id,
        // Localised end to end: the prefix and the stop's own name.
        name: `${tMap("myLocation")} · ${localizedStopName(nearest, locale)}`,
        lat: nearest.lat,
        lon: nearest.lon,
        isCurrentLocation: true,
      });
    });
  }, [tMap, locale]);
}
