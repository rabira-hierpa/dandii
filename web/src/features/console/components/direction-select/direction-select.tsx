"use client";

import type { RouteDirection } from "@/features/console/types/console";
import { cx } from "@/utils/cx";

interface DirectionSelectProps {
  directions: RouteDirection[];
  directionId: number;
  onChange: (directionId: number) => void;
}

/** Only worth showing when there is a second direction to switch to. */
export function DirectionSelect({
  directions,
  directionId,
  onChange,
}: Readonly<DirectionSelectProps>) {
  if (directions.length <= 1) return null;
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-[#5C6B5E]">
      Direction
      <select
        value={directionId}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cx(
          "cursor-pointer rounded-lg border border-[#D6DCD0] bg-white px-2.5 py-2 text-[13px] font-normal text-[#1C2321]",
        )}
      >
        {directions.map((d) => (
          <option key={d.directionId} value={d.directionId}>
            {d.headsign ?? `Direction ${d.directionId}`} — {d.stopCount} stops
          </option>
        ))}
      </select>
    </label>
  );
}
