"use client";

import { useMemo, useRef } from "react";
import type { MapRef } from "react-map-gl/maplibre";
import { LayersPanel } from "@/components/map-kit/layers-panel";
import { BottomSheet } from "@/features/map/components/bottom-sheet";
import { DesktopTopBar } from "@/features/map/components/desktop-top-bar";
import { FloatingControls } from "@/features/map/components/floating-controls";
import { MapCanvas } from "@/features/map/components/map-canvas";
import { MobileTopBar } from "@/features/map/components/mobile-top-bar";
import { SheetContent } from "@/features/map/components/sheet-content";
import { SideDetailColumn } from "@/features/map/components/side-detail-column";
import { MapViewProvider, type MapViewValue } from "@/features/map/context/map-view-context";
import { useDeepLink } from "@/features/map/hooks/use-deep-link";
import { useDirectOpenLabel } from "@/features/map/hooks/use-direct-open-label";
import { useExploreActions } from "@/features/map/hooks/use-explore-actions";
import { useFitDirections } from "@/features/map/hooks/use-fit-directions";
import { useFitSelectedRoute } from "@/features/map/hooks/use-fit-selected-route";
import { useHoverPreview } from "@/features/map/hooks/use-hover-preview";
import { useHubStops } from "@/features/map/hooks/use-hub-stops";
import { useMapCamera } from "@/features/map/hooks/use-map-camera";
import { useNetworkGeojson } from "@/features/map/hooks/use-network-geojson";
import { useRouteDetail } from "@/features/map/hooks/use-route-detail";
import { useSavedRoutes } from "@/features/map/hooks/use-saved-routes";
import { useSearchResults } from "@/features/map/hooks/use-search-results";
import { operatorsByRouteId, resolveHover } from "@/features/map/lib/hover";
import { useExploreStore } from "@/features/map/stores/explore-store";
import type { AccountData } from "@/lib/account";
import { useMapStore } from "@/stores/map-store";
import type { ActiveUser } from "@/types/map";

interface PublicMapProps {
  user: ActiveUser;
  account: AccountData | null;
}

/**
 * The public map page: wires data hooks and the shared stores to the canvas,
 * the sidebar / sheet, and the floating controls. Rendering lives in the
 * child components; this only composes them.
 */
export function PublicMap({ user, account }: Readonly<PublicMapProps>) {
  const mapRef = useRef<MapRef>(null);
  const camera = useMapCamera(mapRef);
  const network = useNetworkGeojson();
  const hubStops = useHubStops();
  const operatorByRouteId = useMemo(() => operatorsByRouteId(network), [network]);

  const selectedRouteId = useMapStore((s) => s.selectedRouteId);
  const hiddenOperators = useMapStore((s) => s.hiddenOperators);
  const hoveredRouteId = useExploreStore((s) => s.hoveredRouteId);
  const collapsed = useExploreStore((s) => s.collapsed);
  const setCollapsed = useExploreStore((s) => s.setCollapsed);

  const { visibleHoveredRouteId, effectiveHoverId } = resolveHover({
    hoveredRouteId,
    selectedRouteId,
    hiddenOperators,
    operatorByRouteId,
  });
  const hoverPreview = useHoverPreview(effectiveHoverId);
  const detail = useRouteDetail(selectedRouteId);
  const searchResults = useSearchResults();
  const saved = useSavedRoutes(account);
  const actions = useExploreActions({ camera, operatorByRouteId });

  useDeepLink();
  useFitSelectedRoute(camera, detail);
  useDirectOpenLabel(detail);
  useFitDirections(camera);

  const view = useMemo<MapViewValue>(
    () => ({
      user,
      account,
      signedIn: Boolean(user),
      detail,
      searchResults,
      isSaved: saved.isSaved,
      toggleSave: saved.toggle,
      actions,
    }),
    [user, account, detail, searchResults, saved.isSaved, saved.toggle, actions],
  );

  return (
    <MapViewProvider value={view}>
      <div className="fixed inset-0 h-dvh w-full overflow-hidden">
        <MapCanvas
          mapRef={mapRef}
          camera={camera}
          network={network}
          hubStops={hubStops}
          detail={detail}
          hoverPreview={hoverPreview}
          visibleHoveredRouteId={visibleHoveredRouteId}
          onSelectRoute={actions.selectRoute}
          onSelectStop={actions.selectStop}
        />
        <MobileTopBar />
        <DesktopTopBar />
        <SideDetailColumn />
        <FloatingControls onLocate={actions.locate} />
        <LayersPanel />
        <BottomSheet
          desktopHidden={collapsed}
          onCollapse={() => setCollapsed(true)}
          onExpand={() => setCollapsed(false)}
        >
          <SheetContent />
        </BottomSheet>
      </div>
    </MapViewProvider>
  );
}
