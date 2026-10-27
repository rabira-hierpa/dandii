"use client";

import { useTranslations } from "next-intl";
import { useLocateStart } from "@/features/map/hooks/use-locate-start";
import { useDirectionsStore } from "@/features/map/stores/directions-store";

interface DirectionsActionsProps {
  loading: boolean;
  onPlan: () => void;
}

export function DirectionsActions({ loading, onPlan }: Readonly<DirectionsActionsProps>) {
  const t = useTranslations("directions");
  const locateStart = useLocateStart();
  const ready = useDirectionsStore((s) => s.from !== null && s.to !== null);
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={locateStart}
        className="cursor-pointer rounded-full border border-[#DADCE0] px-3 py-1.5 text-[12.5px] font-medium text-[#1A73E8] hover:bg-[#F8FBFF]"
      >
        {t("useMyLocation")}
      </button>
      <button
        onClick={onPlan}
        disabled={!ready || loading}
        className="ml-auto cursor-pointer rounded-full bg-[#1A73E8] px-5 py-2 text-[13.5px] font-semibold text-white shadow-sm hover:bg-[#1765CC] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loading ? t("planning") : t("getDirections")}
      </button>
    </div>
  );
}
