"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ExploreActions } from "@/features/map/hooks/use-explore-actions";
import type { SearchResults } from "@/features/map/types/search";
import type { AccountData } from "@/lib/account";
import type { ActiveUser, RouteDetail } from "@/types/map";

/**
 * Data the map's panels share. It lives in context rather than in each panel
 * because BottomSheet renders its children twice (mobile sheet + desktop
 * panel): a hook that fetches would run twice, and so would its analytics.
 */
export interface MapViewValue {
  user: ActiveUser;
  account: AccountData | null;
  signedIn: boolean;
  /** Full detail of the selected route, once loaded. */
  detail: RouteDetail | null;
  searchResults: SearchResults;
  isSaved: (routeId: string) => boolean;
  toggleSave: (routeId: string) => void;
  actions: ExploreActions;
}

const MapViewContext = createContext<MapViewValue | null>(null);

export function MapViewProvider({
  value,
  children,
}: Readonly<{ value: MapViewValue; children: ReactNode }>) {
  return <MapViewContext.Provider value={value}>{children}</MapViewContext.Provider>;
}

export function useMapView(): MapViewValue {
  const value = useContext(MapViewContext);
  if (!value) throw new Error("useMapView must be used inside <MapViewProvider>");
  return value;
}
