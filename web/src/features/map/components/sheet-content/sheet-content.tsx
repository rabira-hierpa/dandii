"use client";

import { DirectionsPanel } from "@/features/map/components/directions-panel";
import { ExplorePanel } from "@/features/map/components/explore-panel";
import { LibraryIconRail } from "@/features/map/components/library-icon-rail";
import { PanelHeader } from "@/features/map/components/panel-header";
import { useMapView } from "@/features/map/context/map-view-context";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useLibraryStore } from "@/features/map/stores/library-store";

/** Body of the mobile sheet and the desktop sidebar (rendered in both). */
export function SheetContent() {
  const { account, signedIn } = useMapView();
  const tab = useExploreStore((s) => s.tab);
  const libraryOpen = useLibraryStore((s) => s.open);
  const librarySection = useLibraryStore((s) => s.section);
  const selectSection = useLibraryStore((s) => s.selectSection);

  return (
    <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
      {libraryOpen && (
        <LibraryIconRail
          section={librarySection}
          onSelect={selectSection}
          unseenCount={account?.unseenCount ?? 0}
          signedIn={signedIn}
        />
      )}
      <div className="flex w-96 max-w-full min-w-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3">
        <PanelHeader />
        {tab === "explore" ? <ExplorePanel /> : <DirectionsPanel />}
      </div>
    </div>
  );
}
