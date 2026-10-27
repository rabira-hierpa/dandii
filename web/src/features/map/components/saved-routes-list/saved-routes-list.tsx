import { RouteChip } from "@/components/route-chip";
import type { SavedRouteItem } from "@/lib/account";
import type { OperatorCode } from "@/lib/operators";

interface SavedRoutesListProps {
  routes: SavedRouteItem[];
  onSelectRoute: (routeId: string) => void;
}

export function SavedRoutesList({ routes, onSelectRoute }: Readonly<SavedRoutesListProps>) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="text-[10.5px] font-semibold tracking-wide text-[#5F6368] uppercase">Saved routes</div>
      {routes.length === 0 ? (
        <p className="py-3 text-[13px] text-[#80868B]">No saved routes yet. Open a route and tap the bookmark.</p>
      ) : (
        routes.map((r) => (
          <button
            key={r.routeId}
            type="button"
            onClick={() => onSelectRoute(r.routeId)}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-left hover:bg-[#F8F9FA]"
          >
            <RouteChip shortName={r.shortName} operatorCode={r.operatorCode as OperatorCode | null} size="sm" />
            <span className="min-w-0 truncate text-[13px] text-[#202124]">{r.longName}</span>
          </button>
        ))
      )}
    </div>
  );
}
