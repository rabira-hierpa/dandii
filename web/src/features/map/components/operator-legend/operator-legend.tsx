"use client";

import { OPERATOR_META } from "@/lib/operators";
import { useMapStore } from "@/stores/map-store";
import { cx } from "@/utils/cx";

/** Colour key for the network, with hidden operators struck through. */
export function OperatorLegend() {
  const hiddenOperators = useMapStore((s) => s.hiddenOperators);
  return (
    <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 pt-0.5">
      {Object.values(OPERATOR_META).map((meta) => (
        <span
          key={meta.code}
          className={cx(
            "flex items-center gap-1.5 text-[11.5px] font-medium",
            hiddenOperators.includes(meta.code)
              ? "text-[#BDC1C6] line-through"
              : "text-[#5F6368]",
          )}
        >
          <span className="h-1 w-4 rounded-sm" style={{ background: meta.color }} />
          {meta.short}
        </span>
      ))}
    </div>
  );
}
