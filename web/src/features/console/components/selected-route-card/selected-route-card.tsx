"use client";

import { RouteChip } from "@/components/route-chip";
import { RouteStatusBadge } from "@/features/console/components/route-status-badge";
import { RouteTabBody } from "@/features/console/components/route-tab-body";
import { RouteTabs } from "@/features/console/components/route-tabs";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import type { NetworkRoute } from "@/features/console/types/network";
import { cx } from "@/utils/cx";

interface SelectedRouteCardProps {
  route: NetworkRoute;
  isMaintainer: boolean;
  canDraw: boolean;
  onChanged: () => void;
}

export function SelectedRouteCard({
  route,
  isMaintainer,
  canDraw,
  onChanged,
}: Readonly<SelectedRouteCardProps>) {
  const detail = useRouteEditorStore((s) => s.detail);
  const feedback = useRouteEditorStore((s) => s.feedback);

  const stopCount = detail ? (detail.stopsByDirection[0]?.length ?? null) : null;
  const tripCount = detail
    ? detail.directions.reduce((n, d) => n + d.tripCount, 0)
    : null;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#E2E6DE] bg-white p-4">
      <div className="flex items-center gap-2">
        <RouteChip shortName={route.shortName} operatorCode={route.operatorCode} />
        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#1C2321]">
          {route.longName}
        </span>
        <RouteStatusBadge closure={route.closure} />
      </div>

      <RouteTabs stopCount={stopCount} tripCount={tripCount} />

      {feedback && (
        <div
          className={cx(
            "rounded-lg px-3 py-2 text-[12.5px]",
            feedback.kind === "error"
              ? "bg-[#FEF2F2] text-[#B91C1C]"
              : "bg-[#DCFCE7] text-[#15803D]",
          )}
        >
          {feedback.message}
        </div>
      )}

      <RouteTabBody
        route={route}
        isMaintainer={isMaintainer}
        canDraw={canDraw}
        onChanged={onChanged}
      />
    </div>
  );
}
