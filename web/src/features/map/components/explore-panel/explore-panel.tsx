"use client";

import { useTranslations } from "next-intl";
import { AgencyFilter } from "@/features/map/components/agency-filter";
import { DetailSection } from "@/features/map/components/detail-section";
import { LibraryPanel } from "@/features/map/components/library-panel";
import { OperatorLegend } from "@/features/map/components/operator-legend";
import { SearchField } from "@/features/map/components/search-field";
import { SearchResults } from "@/features/map/components/search-results";
import { useMapView } from "@/features/map/context/map-view-context";
import { isSearchQuery } from "@/features/map/lib/search";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useLibraryStore } from "@/features/map/stores/library-store";
import { useRecentSearches } from "@/lib/recent-searches";

/** What the Explore tab shows, decided from the search text and what is open. */
export function ExplorePanel() {
  const t = useTranslations("map");
  const { account, signedIn, detail, searchResults, actions } = useMapView();
  const recentSearches = useRecentSearches();
  const query = useExploreStore((s) => s.query);
  const detailSource = useExploreStore((s) => s.detailSource);
  const selectedStop = useExploreStore((s) => s.selectedStop);
  const setQuery = useExploreStore((s) => s.setQuery);
  const libraryOpen = useLibraryStore((s) => s.open);
  const librarySection = useLibraryStore((s) => s.section);

  const searching = isSearchQuery(query);
  const hasSelection = Boolean(selectedStop || detail);
  // A direct open puts the origin stop's name in the box as a label, not a search.
  const searchActive = searching && detailSource !== "direct";
  const hasMatches = searchResults.routes.length > 0 || searchResults.stops.length > 0;
  const showLibrary = libraryOpen && librarySection !== null && !searching && !hasSelection;
  const showLegend = !searching && !hasSelection && !(libraryOpen && librarySection);

  return (
    <div className="flex flex-col gap-2.5">
      <SearchField variant="panel" />
      {searchActive && <AgencyFilter />}
      {showLibrary && (
        <LibraryPanel
          section={librarySection}
          account={account}
          recents={recentSearches}
          onSelectRoute={(routeId) => actions.selectRoute(routeId)}
          onSelectRecent={setQuery}
          signedIn={signedIn}
        />
      )}
      {searchActive && hasMatches && <SearchResults />}
      {searchActive && !hasMatches && (
        <div className="py-2 text-center text-[13px] text-[#80868B]">{t("noResults")}</div>
      )}
      {hasSelection && <DetailSection />}
      {showLegend && <OperatorLegend />}
    </div>
  );
}
