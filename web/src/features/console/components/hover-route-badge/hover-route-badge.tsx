import { RouteChip } from "@/components/route-chip";
import { RouteStatusBadge } from "@/features/console/components/route-status-badge";
import type { NetworkRoute } from "@/features/console/types/network";

interface HoverRouteBadgeProps {
  route: NetworkRoute;
}

export function HoverRouteBadge({ route }: Readonly<HoverRouteBadgeProps>) {
  return (
    <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 flex max-w-[80%] items-center gap-2 rounded-lg border border-[#E2E6DE] bg-white/95 px-2.5 py-1.5 shadow-sm backdrop-blur">
      <RouteChip shortName={route.shortName} operatorCode={route.operatorCode} size="sm" />
      <span className="min-w-0 truncate text-[12.5px] font-medium text-[#1C2321]">
        {route.longName}
      </span>
      {route.closure && <RouteStatusBadge closure={route.closure} size="sm" />}
    </div>
  );
}
