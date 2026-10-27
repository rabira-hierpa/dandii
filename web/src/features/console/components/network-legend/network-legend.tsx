"use client";

import { countClosures } from "@/features/console/lib/route-status";
import type { NetworkRoute } from "@/features/console/types/network";
import { ga } from "@/lib/gtag";
import { CLOSED_ROUTE_COLOR, OPERATOR_META, type OperatorCode } from "@/lib/operators";
import { cx } from "@/utils/cx";

interface NetworkLegendProps {
  routes: NetworkRoute[];
  hiddenOperators: OperatorCode[];
  onToggleOperator: (code: OperatorCode) => void;
}

export function NetworkLegend({
  routes,
  hiddenOperators,
  onToggleOperator,
}: Readonly<NetworkLegendProps>) {
  const counts = countClosures(routes);

  return (
    <div className="mb-2.5 flex flex-wrap items-center gap-2">
      {Object.values(OPERATOR_META).map((meta) => {
        const visible = !hiddenOperators.includes(meta.code);
        return (
          <button
            key={meta.code}
            type="button"
            onClick={() => {
              ga.toggleLayer(meta.code, !visible);
              onToggleOperator(meta.code);
            }}
            aria-pressed={visible}
            title={visible ? `Hide ${meta.short} on the map` : `Show ${meta.short} on the map`}
            className={cx(
              "flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-semibold transition-colors",
              visible
                ? "border-[#D6DCD0] text-[#5C6B5E] hover:bg-[#F4F5F2]"
                : "border-[#E8EBE6] text-[#BDC1C6] line-through",
            )}
          >
            <span className="h-1 w-4.5 rounded-sm" style={{ background: meta.color }} />
            {meta.short}
          </button>
        );
      })}
      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#5C6B5E]">
        <span
          className="h-1 w-4.5 rounded-sm"
          style={{
            background: `repeating-linear-gradient(90deg, ${CLOSED_ROUTE_COLOR} 0 4px, transparent 4px 7px)`,
          }}
        />
        Closed
      </span>
      <span className="ml-auto text-xs text-[#5C6B5E]">
        {counts.open} open · {counts.closed} closed · {counts.partial} partial
      </span>
    </div>
  );
}
