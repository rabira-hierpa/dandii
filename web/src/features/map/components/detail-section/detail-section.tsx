"use client";

import { useTranslations } from "next-intl";
import { SelectionDetail } from "@/features/map/components/selection-detail";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { cx } from "@/utils/cx";

/**
 * Detail stacked under the search box: always on mobile, and on desktop only
 * for a direct open (State C). A search-opened detail uses the side column.
 */
export function DetailSection() {
  const t = useTranslations("map");
  const tc = useTranslations("common");
  const detailSource = useExploreStore((s) => s.detailSource);
  const clearSelection = useExploreStore((s) => s.clearSelection);

  return (
    <div className={cx("flex flex-col gap-2", detailSource === "search" && "sm:hidden")}>
      <button
        onClick={clearSelection}
        className="flex cursor-pointer items-center gap-1.5 self-start rounded-full px-2 py-1 text-[13px] font-semibold text-[#1A73E8] hover:bg-[#F1F3F4]"
      >
        ← {detailSource === "search" ? t("backToResults") : tc("close")}
      </button>
      <SelectionDetail />
    </div>
  );
}
