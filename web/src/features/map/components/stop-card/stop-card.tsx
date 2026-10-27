"use client";

import { useLocale, useTranslations } from "next-intl";
import { localizedStopName } from "@/lib/stop-i18n";
import type { StopSearchResult } from "@/types/map";

interface StopCardProps {
  stop: StopSearchResult;
  onDirections: (stop: StopSearchResult) => void;
}

/** Stop details card shared by the mobile sheet and the desktop side panel. */
export function StopCard({ stop, onDirections }: Readonly<StopCardProps>) {
  const t = useTranslations("map");
  const locale = useLocale();
  return (
    <div className="rounded-2xl bg-[#F8F9FA] p-3.5">
      <div className="flex items-center gap-2.5">
        <span className="size-3 shrink-0 rounded-full border-[3px] border-[#1A73E8] bg-white" />
        <div className="min-w-0 flex-1 text-[14px] font-semibold text-[#202124]">
          {localizedStopName(stop, locale)}
        </div>
      </div>
      <div className="mt-1 pl-5.5 text-[11.5px] text-[#5F6368]">
        {stop.lat.toFixed(5)}, {stop.lon.toFixed(5)}
      </div>
      <button
        className="mt-3 w-full cursor-pointer rounded-full bg-[#1A73E8] py-2 text-[13px] font-semibold text-white hover:bg-[#1765CC]"
        onClick={() => onDirections(stop)}
        type="button"
      >
        {t("directionsToHere")}
      </button>
    </div>
  );
}
