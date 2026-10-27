"use client";

import { useTranslations } from "next-intl";
import { DirectRouteCard } from "@/features/map/components/direct-route-card";
import { JourneyCard } from "@/features/map/components/journey-card";
import { filterDirect, filterJourneys } from "@/features/map/lib/directions-filter";
import { useDirectionsStore } from "@/features/map/stores/directions-store";

/** Ranked direct routes, or transfer journeys when no single route exists. */
export function DirectionsResults({ loading }: Readonly<{ loading: boolean }>) {
  const t = useTranslations("directions");
  const results = useDirectionsStore((s) => s.results);
  const fallback = useDirectionsStore((s) => s.fallback);
  const operators = useDirectionsStore((s) => s.operators);
  const selectedRouteId = useDirectionsStore((s) => s.selectedRouteId);
  const selectedJourneyId = useDirectionsStore((s) => s.selectedJourneyId);
  const selectRoute = useDirectionsStore((s) => s.selectRoute);
  const selectJourney = useDirectionsStore((s) => s.selectJourney);

  const direct = filterDirect(results, operators);
  const journeys = filterJourneys(fallback, operators);
  const noDirect = !results || results.length === 0;
  const nothingAtAll = results !== null && noDirect && (!fallback || fallback.length === 0);

  return (
    <>
      {nothingAtAll && !loading && (
        <div className="rounded-xl bg-[#F8F9FA] px-3 py-4 text-center text-[13px] text-[#5F6368]">
          {t("noRoute")}
        </div>
      )}

      {direct && direct.length > 0 && (
        <div className="flex flex-col gap-2">
          {direct.map((route) => (
            <DirectRouteCard
              key={route.routeId}
              route={route}
              active={route.routeId === selectedRouteId}
              onClick={() => selectRoute(route.routeId)}
            />
          ))}
        </div>
      )}

      {noDirect && journeys && journeys.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="text-[11px] font-semibold tracking-wide text-[#5F6368] uppercase">
            {t("requiresTransfer")}
          </div>
          {journeys.map((journey) => (
            <JourneyCard
              key={journey.id}
              journey={journey}
              active={journey.id === selectedJourneyId}
              onClick={() => selectJourney(journey.id)}
            />
          ))}
        </div>
      )}
    </>
  );
}
