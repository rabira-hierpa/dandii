"use client";

import { useMemo, useState } from "react";
import { RouteChip } from "@/components/route-chip";
import { RouteStatusBadge } from "@/features/console/components/route-status-badge";
import { panelRoutesFor } from "@/features/console/lib/route-panel";
import type { NetworkRoute } from "@/features/console/types/network";
import type { OperatorCode } from "@/lib/operators";
import { cx } from "@/utils/cx";

interface RouteSearchPanelProps {
  routes: NetworkRoute[];
  selectedRouteId: string | null;
  isOperatorVisible: (code: OperatorCode | null) => boolean;
  onSelect: (routeId: string) => void;
}

export function RouteSearchPanel({
  routes,
  selectedRouteId,
  isOperatorVisible,
  onSelect,
}: Readonly<RouteSearchPanelProps>) {
  // Only this panel reads the text, so it stays local.
  const [search, setSearch] = useState("");
  const searching = search.trim().length > 0;

  const matches = useMemo(
    () => panelRoutesFor(routes, search, isOperatorVisible),
    [routes, search, isOperatorVisible],
  );

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-[#E2E6DE] bg-white p-4">
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search routes…"
        aria-label="Search routes"
        className="rounded-lg border border-[#D6DCD0] bg-white px-3 py-2 text-[13px] text-[#1C2321]"
      />
      <div className="text-[11.5px] font-semibold tracking-wide text-[#5C6B5E] uppercase">
        {searching ? "Search results" : "Currently closed"}
      </div>
      <div className="flex max-h-[38vh] flex-col gap-1.5 overflow-y-auto">
        {matches.map((route) => (
          <button
            title={route.longName}
            type="button"
            key={route.id}
            onClick={() => onSelect(route.id)}
            className={cx(
              "flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-left",
              selectedRouteId === route.id
                ? "border-[#86B98F] bg-[#F3F8F1]"
                : "border-[#E2E6DE] bg-white hover:bg-[#F8FAF6]",
            )}
          >
            <RouteChip shortName={route.shortName} operatorCode={route.operatorCode} size="sm" />
            <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-[#1C2321]">
              {route.longName}
            </span>
            <RouteStatusBadge closure={route.closure} size="sm" />
          </button>
        ))}
        {matches.length === 0 && (
          <div className="py-3 text-center text-[12.5px] text-[#7E9182]">
            {searching ? "No routes match." : "All routes are open."}
          </div>
        )}
      </div>
    </div>
  );
}
