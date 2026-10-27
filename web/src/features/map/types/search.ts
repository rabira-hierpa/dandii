import type { RouteSearchResult, StopSearchResult } from "@/types/map";

export interface SearchResults {
  routes: RouteSearchResult[];
  stops: StopSearchResult[];
}
