import { useEffect, useState } from "react";
import { fetchJson } from "@/features/map/lib/api";
import { isSearchQuery, SEARCH_DEBOUNCE_MS } from "@/features/map/lib/search";
import { useExploreStore } from "@/features/map/stores/explore-store";
import type { SearchResults } from "@/features/map/types/search";
import { ga } from "@/lib/gtag";

const NO_RESULTS: SearchResults = { routes: [], stops: [] };

/**
 * Search-as-you-type for the current query and agency filter. Skipped while a
 * direct (map / saved / deep-link) detail is open: the box then holds the
 * origin stop's name as a label, not a search.
 */
export function useSearchResults(): SearchResults {
  const query = useExploreStore((s) => s.query);
  const detailSource = useExploreStore((s) => s.detailSource);
  const operatorFilter = useExploreStore((s) => s.operatorFilter);
  const [fetched, setFetched] = useState<SearchResults>(NO_RESULTS);

  useEffect(() => {
    if (detailSource === "direct" || !isSearchQuery(query)) return;
    const controller = new AbortController();
    const handle = setTimeout(async () => {
      const params = new URLSearchParams({ q: query });
      if (operatorFilter.length > 0) params.set("operators", operatorFilter.join(","));
      const data = await fetchJson<SearchResults>(`/api/search?${params}`, controller.signal);
      if (!data || controller.signal.aborted) return;
      setFetched(data);
      ga.search(query);
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      clearTimeout(handle);
      controller.abort();
    };
  }, [query, detailSource, operatorFilter]);

  return isSearchQuery(query) ? fetched : NO_RESULTS;
}
