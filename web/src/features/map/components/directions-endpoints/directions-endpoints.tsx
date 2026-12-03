"use client";

import { SwitchVertical01 } from "@untitledui/icons";
import { useTranslations } from "next-intl";
import { EndpointInput } from "@/features/map/components/endpoint-input";
import { useDirectionsStore } from "@/features/map/stores/directions-store";

/** The start and destination pickers with a swap control between them. */
export function DirectionsEndpoints() {
  const t = useTranslations("directions");
  const from = useDirectionsStore((s) => s.from);
  const to = useDirectionsStore((s) => s.to);
  const setFrom = useDirectionsStore((s) => s.setFrom);
  const setTo = useDirectionsStore((s) => s.setTo);
  const swap = useDirectionsStore((s) => s.swap);
  return (
    <div className="relative flex flex-col gap-2">
      <EndpointInput
        placeholder={t("chooseStart")}
        value={from}
        onSelect={setFrom}
        dotClass="border-[3px] border-[#1A73E8] bg-white"
      />
      <EndpointInput
        placeholder={t("chooseDestination")}
        value={to}
        onSelect={setTo}
        dotClass="bg-[#D93025]"
      />
      <button
        aria-label={t("swap")}
        onClick={swap}
        className="absolute top-1/2 -right-1 -translate-y-1/2 cursor-pointer rounded-full p-2 text-[#5F6368] hover:bg-[#F1F3F4]"
      >
        <SwitchVertical01 className="size-4.5" />
      </button>
    </div>
  );
}
