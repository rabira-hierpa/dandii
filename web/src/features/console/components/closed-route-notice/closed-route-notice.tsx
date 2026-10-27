"use client";

import { ClosureSummary } from "@/features/console/components/closure-summary";
import type { RouteClosure } from "@/features/console/types/network";
import { CLOSURE_REASON_LABELS } from "@/lib/operators";

interface ClosedRouteNoticeProps {
  routeId: string;
  closure: RouteClosure;
  isPending: boolean;
  onReopen: () => void;
}

export function ClosedRouteNotice({
  routeId,
  closure,
  isPending,
  onReopen,
}: Readonly<ClosedRouteNoticeProps>) {
  const whole = closure.kind === "WHOLE_ROUTE";
  return (
    <div className="flex flex-col gap-3">
      <div
        className="rounded-lg px-3 py-2 text-[12.5px]"
        style={{
          background: whole ? "#FEF2F2" : "#FFF7ED",
          color: whole ? "#991B1B" : "#9A3412",
        }}
      >
        <div className="font-semibold">{whole ? "Closed" : "Partially closed"}</div>
        <ClosureSummary closure={closure} routeId={routeId} />
        <div className="mt-1">
          {CLOSURE_REASON_LABELS[closure.reason]}
          {closure.note && ` — ${closure.note}`}
        </div>
        <div className="mt-0.5 text-[11.5px] opacity-75">
          until {new Date(closure.endsAt).toLocaleString()}
        </div>
      </div>
      <button
        type="button"
        onClick={onReopen}
        disabled={isPending}
        className="cursor-pointer self-start rounded-lg border border-[#86EFAC] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#15803D] hover:bg-[#F0FDF4] disabled:opacity-50"
      >
        {isPending ? "Reopening…" : "Reopen route"}
      </button>
    </div>
  );
}
