"use client";

import { useTranslations } from "next-intl";
import { DandiiLogo } from "@/components/foundations/logo/dandii-logo";
import { LibraryMenuButton } from "@/features/map/components/library-menu-button";
import { useMapView } from "@/features/map/context/map-view-context";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useLibraryStore } from "@/features/map/stores/library-store";
import type { MapTab } from "@/features/map/types/layout";
import { cx } from "@/utils/cx";

const TABS: MapTab[] = ["explore", "directions"];

/** Hamburger, brand wordmark and the Explore / Directions switch. */
export function PanelHeader() {
  const t = useTranslations("map");
  const { signedIn, actions } = useMapView();
  const tab = useExploreStore((s) => s.tab);
  const libraryOpen = useLibraryStore((s) => s.open);
  const toggleLibrary = useLibraryStore((s) => s.toggle);

  return (
    <div className="flex items-center gap-1.5">
      <LibraryMenuButton open={libraryOpen} onToggle={() => toggleLibrary(signedIn)} />
      <div className="min-w-0">
        <DandiiLogo />
      </div>
      <div className="ml-auto flex shrink-0 rounded-full bg-[#F1F3F4] p-0.5">
        {TABS.map((name) => (
          <button
            key={name}
            onClick={() => actions.changeTab(name)}
            className={cx(
              "cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold capitalize",
              tab === name ? "bg-white text-[#1A73E8] shadow-sm" : "text-[#5F6368]",
            )}
          >
            {t(name)}
          </button>
        ))}
      </div>
    </div>
  );
}
