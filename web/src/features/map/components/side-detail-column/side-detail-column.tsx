"use client";

import { useTranslations } from "next-intl";
import { SelectionDetail } from "@/features/map/components/selection-detail";
import { useMapView } from "@/features/map/context/map-view-context";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useLibraryStore } from "@/features/map/stores/library-store";
import { cx } from "@/utils/cx";

/** Desktop State B: the detail in its own column beside the search results. */
export function SideDetailColumn() {
  const t = useTranslations("map");
  const { detail } = useMapView();
  const tab = useExploreStore((s) => s.tab);
  const detailSource = useExploreStore((s) => s.detailSource);
  const selectedStop = useExploreStore((s) => s.selectedStop);
  const clearSelection = useExploreStore((s) => s.clearSelection);
  const libraryOpen = useLibraryStore((s) => s.open);

  const visible = tab === "explore" && detailSource === "search" && Boolean(detail || selectedStop);
  if (!visible) return null;

  return (
    <div
      className={cx(
        "absolute top-4 z-30 hidden max-h-[calc(100dvh-6rem)] w-96 flex-col overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-black/5 sm:flex",
        libraryOpen ? "left-[29rem]" : "left-[26rem]",
      )}
    >
      <div className="flex items-center gap-1 border-b border-[#EEF1EA] px-3 py-2">
        <button
          type="button"
          onClick={clearSelection}
          aria-label="Back"
          className="flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-1 text-[13px] font-semibold text-[#1A73E8] hover:bg-[#F1F3F4]"
        >
          ← {t("backToResults")}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <SelectionDetail />
      </div>
    </div>
  );
}
