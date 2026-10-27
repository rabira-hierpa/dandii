import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { fetchJson } from "@/features/map/lib/api";
import { useDirectionsStore } from "@/features/map/stores/directions-store";
import { ga } from "@/lib/gtag";
import { useMapStore } from "@/stores/map-store";
import type { DirectRoute, TransferJourney } from "@/types/map";

interface DirectionsResponse {
  direct?: DirectRoute[];
  fallback?: TransferJourney[];
}

/** Plans a journey between the chosen stops and stores the ranked results. */
export function useDirectionsPlanner() {
  const t = useTranslations("directions");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const plan = useCallback(async () => {
    const { from, to, startPlanning, receive } = useDirectionsStore.getState();
    if (!from || !to) return;
    ga.directionsRequest(from.id, to.id);
    setLoading(true);
    setError(null);
    startPlanning();
    const params = new URLSearchParams({ from: from.id, to: to.id });
    const data = await fetchJson<DirectionsResponse>(`/api/directions?${params}`);
    if (data) {
      receive({ direct: data.direct ?? [], fallback: data.fallback ?? [], endpoints: { from, to } });
      useMapStore.getState().setSheetSnap("half");
    } else {
      setError(t("unavailable"));
    }
    setLoading(false);
  }, [t]);

  return { loading, error, plan };
}
