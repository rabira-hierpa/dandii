import type { StopSearchResult } from "@/types/map";

export interface DirectionsEndpoint extends StopSearchResult {
  isCurrentLocation?: boolean;
}

export interface DirectionsEndpoints {
  from: DirectionsEndpoint;
  to: DirectionsEndpoint;
}
