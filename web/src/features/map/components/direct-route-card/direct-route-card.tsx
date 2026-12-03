"use client";

import { useLocale } from "next-intl";
import { RouteStopList } from "@/features/map/components/route-stop-list";
import { formatMinutes } from "@/features/map/lib/format";
import { localizedStopName } from "@/lib/stop-i18n";
import type { DirectRoute } from "@/types/map";
import { cx } from "@/utils/cx";

const FALLBACK_COLOR = "#5F6368";

interface DirectRouteCardProps {
  route: DirectRoute;
  active: boolean;
  onClick: () => void;
}

/** One single-seat result: the route, its times, and (when picked) its stops. */
export function DirectRouteCard({ route, active, onClick }: Readonly<DirectRouteCardProps>) {
  const locale = useLocale();
  const color = route.operator?.color ?? FALLBACK_COLOR;
  const walk = route.walkToBoardMeters + route.walkFromAlightMeters;
  const headwayMin = Math.round((route.waitSecs * 2) / 60);
  return (
    <button
      onClick={onClick}
      className={cx(
        "flex cursor-pointer flex-col gap-1.5 rounded-2xl border-2 p-3 text-left transition-colors",
        active ? "bg-white shadow-md" : "border-transparent bg-[#F8F9FA] hover:bg-[#F1F3F4]",
      )}
      style={active ? { borderColor: color } : undefined}
    >
      <div className="flex items-center gap-2">
        <span
          className="shrink-0 rounded-md px-2 py-0.5 text-[12px] font-bold text-white"
          style={{ background: color }}
        >
          {route.shortName}
        </span>
        {route.operator && (
          <span className="text-[11px] font-semibold tracking-wide uppercase" style={{ color }}>
            {route.operator.name}
          </span>
        )}
        {route.closed && (
          <span className="rounded-full bg-[#FCE8E6] px-1.5 py-0.5 text-[10px] font-bold text-[#C5221F] uppercase">
            Closed
          </span>
        )}
        <span className="ml-auto text-[16px] font-bold text-[#202124]">
          {formatMinutes(route.totalSecs)}
        </span>
      </div>

      <div className="flex items-center gap-1.5 text-[12.5px] text-[#3C4043]">
        <span className="min-w-0 truncate font-medium">{localizedStopName(route.board, locale)}</span>
        <span className="text-[#9AA0A6]">→</span>
        <span className="min-w-0 truncate font-medium">{localizedStopName(route.alight, locale)}</span>
      </div>

      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11.5px] text-[#5F6368]">
        <span>{formatMinutes(route.inVehicleSecs)} ride</span>
        <span>·</span>
        <span>{route.numStops} stops</span>
        {walk > 0 && (
          <>
            <span>·</span>
            <span>{walk} m walk</span>
          </>
        )}
        <span>·</span>
        <span>every ~{headwayMin} min</span>
        {route.fareEtb != null && (
          <span className="ml-auto font-semibold text-[#202124]">≈ {route.fareEtb} ETB</span>
        )}
      </div>

      {active && route.stops.length > 0 && <RouteStopList stops={route.stops} />}
    </button>
  );
}
