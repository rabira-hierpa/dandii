"use client";

import { useLocale } from "next-intl";
import { localizedStopName } from "@/lib/stop-i18n";
import type { DirectRoute } from "@/types/map";
import { cx } from "@/utils/cx";

const START_COLOR = "#1A73E8";
const END_COLOR = "#D93025";
const MID_COLOR = "#BDC1C6";

function dotColorAt(index: number, count: number): string {
  if (index === 0) return START_COLOR;
  return index === count - 1 ? END_COLOR : MID_COLOR;
}

/** Stop-by-stop timeline of a ride, board to alight. */
export function RouteStopList({ stops }: Readonly<{ stops: DirectRoute["stops"] }>) {
  const locale = useLocale();
  return (
    <ol className="mt-1 flex flex-col border-t border-[#EEF1EA] pt-2">
      {stops.map((stop, i) => {
        const isFirst = i === 0;
        const isLast = i === stops.length - 1;
        return (
          <li key={`${stop.id}-${i}`} className="flex items-stretch gap-2.5">
            <span className="flex w-3 flex-col items-center">
              {!isFirst && <span className="h-1.5 w-0.5 bg-[#DADCE0]" />}
              <span
                className="size-2.5 shrink-0 rounded-full border-2 border-white"
                style={{ background: dotColorAt(i, stops.length), boxShadow: "0 0 0 1px #DADCE0" }}
              />
              {!isLast && <span className="w-0.5 flex-1 bg-[#DADCE0]" />}
            </span>
            <span
              className={cx(
                "py-0.5 text-[12px]",
                isFirst || isLast ? "font-semibold text-[#202124]" : "text-[#5F6368]",
              )}
            >
              {localizedStopName(stop, locale)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
