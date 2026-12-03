"use client";

import { useLocale, useTranslations } from "next-intl";
import { RouteChip } from "@/components/route-chip";
import { useMapView } from "@/features/map/context/map-view-context";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { localizedStopName } from "@/lib/stop-i18n";
import { useMapStore } from "@/stores/map-store";
import { cx } from "@/utils/cx";

const ROW = "flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-left";
const SECTION_LABEL = "mt-1 text-[10.5px] font-semibold tracking-wide text-[#5F6368] uppercase";

/**
 * Route and stop matches. Beside an open detail they stay visible on desktop
 * (Google-Maps style); on mobile the detail takes over the sheet.
 */
export function SearchResults() {
  const t = useTranslations("map");
  const locale = useLocale();
  const { searchResults, detail, actions } = useMapView();
  const selectedRouteId = useMapStore((s) => s.selectedRouteId);
  const selectedStop = useExploreStore((s) => s.selectedStop);
  const setHoveredRouteId = useExploreStore((s) => s.setHoveredRouteId);
  const { routes, stops } = searchResults;

  return (
    <div className={cx("flex flex-col gap-0.5", (detail || selectedStop) && "max-sm:hidden")}>
      {routes.length > 0 && <div className={SECTION_LABEL}>{t("routes")}</div>}
      {routes.map((route) => (
        <button
          key={route.id}
          onClick={() => actions.selectRoute(route.id, { fromSearch: true })}
          onMouseEnter={() => setHoveredRouteId(route.id)}
          onMouseLeave={() => setHoveredRouteId(null)}
          className={cx(ROW, route.id === selectedRouteId ? "bg-[#E8F0FE]" : "hover:bg-[#F8F9FA]")}
        >
          <RouteChip shortName={route.shortName} operatorCode={route.operatorCode} size="sm" />
          <span className="min-w-0 truncate text-[13px] text-[#202124]">{route.longName}</span>
        </button>
      ))}
      {stops.length > 0 && <div className={SECTION_LABEL}>{t("stops")}</div>}
      {stops.map((stop) => (
        <button
          key={stop.id}
          onClick={() => actions.selectStop(stop, { fromSearch: true })}
          className={cx(ROW, stop.id === selectedStop?.id ? "bg-[#E8F0FE]" : "hover:bg-[#F8F9FA]")}
        >
          <span className="size-2.5 shrink-0 rounded-full border-[3px] border-[#1A73E8] bg-white" />
          <span className="min-w-0 flex-1 truncate text-[13px] text-[#202124]">
            {localizedStopName(stop, locale)}
          </span>
          {stop.count && stop.count > 1 && (
            <span className="shrink-0 rounded-full bg-[#F1F3F4] px-1.5 py-0.5 text-[10.5px] font-medium text-[#5F6368]">
              {t("stopsCount", { count: stop.count })}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
