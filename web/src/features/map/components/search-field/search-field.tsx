"use client";

import { SearchLg } from "@untitledui/icons";
import { useTranslations } from "next-intl";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useMapStore } from "@/stores/map-store";
import { cx } from "@/utils/cx";

type SearchFieldVariant = "panel" | "floating";

const STYLES: Record<SearchFieldVariant, { wrapper: string; icon: string; input: string }> = {
  panel: {
    wrapper: "relative max-sm:hidden",
    icon: "left-3.5",
    input:
      "w-full rounded-full bg-[#F1F3F4] py-2.5 pr-4 pl-10 text-[14px] text-[#202124] placeholder:text-[#5F6368] focus:bg-white focus:outline-2 focus:outline-[#1A73E8]",
  },
  floating: {
    wrapper: "relative flex-1",
    icon: "left-4",
    input:
      "h-12 w-full rounded-full bg-white pr-4 pl-11 text-[15px] text-[#202124] shadow-[0_1px_6px_rgba(0,0,0,0.25)] placeholder:text-[#5F6368] focus:outline-none",
  },
};

/**
 * The search box. "panel" sits in the desktop sidebar; "floating" is the
 * mobile pill over the map, which also pulls the sheet up on focus.
 */
export function SearchField({ variant }: Readonly<{ variant: SearchFieldVariant }>) {
  const t = useTranslations("map");
  const query = useExploreStore((s) => s.query);
  const typeQuery = useExploreStore((s) => s.typeQuery);
  const style = STYLES[variant];

  const handleFocus = () => {
    useExploreStore.getState().setTab("explore");
    useMapStore.getState().setSheetSnap("half");
  };

  return (
    <div className={style.wrapper}>
      <SearchLg
        className={cx(
          "pointer-events-none absolute top-1/2 size-4.5 -translate-y-1/2 text-[#5F6368]",
          style.icon,
        )}
      />
      <input
        value={query}
        onChange={(e) => typeQuery(e.target.value)}
        onFocus={variant === "floating" ? handleFocus : undefined}
        placeholder={t(variant === "floating" ? "searchPlaceholderMobile" : "searchPlaceholder")}
        className={style.input}
      />
    </div>
  );
}
