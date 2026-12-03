"use client";

import { useCallback, useMemo, useRef } from "react";
import MapGl, { type MapLayerMouseEvent, type MapRef } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { LayersPanel } from "@/components/map-kit/layers-panel";
import { ADDIS_CENTER, BASEMAP_STYLE } from "@/components/map-kit/map-style";
import { StopMarkersLayer } from "@/components/map-kit/stop-markers-layer";
import { HoverRouteBadge } from "@/features/console/components/hover-route-badge";
import { LayersToggleButton } from "@/features/console/components/layers-toggle-button";
import { MapEmptyNotice } from "@/features/console/components/map-empty-notice";
import { NetworkLegend } from "@/features/console/components/network-legend";
import { NetworkRoutesLayers } from "@/features/console/components/network-routes-layers";
import { PickedStopLayer } from "@/features/console/components/picked-stop-layer";
import { RouteSearchPanel } from "@/features/console/components/route-search-panel";
import { RoutesLoadingNotice } from "@/features/console/components/routes-loading-notice";
import { SelectedRouteCard } from "@/features/console/components/selected-route-card";
import { ShapeContextMenu } from "@/features/console/components/shape-context-menu";
import {
  SHAPE_WAYPOINT_LAYER_ID,
  ShapeDrawLayer,
} from "@/features/console/components/shape-draw-layer";
import { ShapeDrawToolbar } from "@/features/console/components/shape-draw-toolbar";
import { useDraftGuards } from "@/features/console/hooks/use-draft-guards";
import { useMapFocus } from "@/features/console/hooks/use-map-focus";
import { useNetworkGeojson } from "@/features/console/hooks/use-network-geojson";
import { useRouteEditorLoader } from "@/features/console/hooks/use-route-editor-loader";
import { useRouteHover } from "@/features/console/hooks/use-route-hover";
import { useSelectedStops } from "@/features/console/hooks/use-selected-stops";
import { useShapeDraw } from "@/features/console/hooks/use-shape-draw";
import { useShapeDrawController } from "@/features/console/hooks/use-shape-draw-controller";
import {
  CLOSED_ROUTE_OPACITY,
  OPEN_ROUTE_OPACITY,
  fadeHiddenOperators,
  isOperatorShown,
  visibleOperatorCodes,
} from "@/features/console/lib/route-opacity";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import { useShapeDrawStore } from "@/features/console/stores/shape-draw-store";
import { useStopPlacementStore } from "@/features/console/stores/stop-placement-store";
import type { NetworkRoute } from "@/features/console/types/network";
import { useMediaQuery } from "@/hooks/use-media-query";
import { ga } from "@/lib/gtag";
import type { OperatorCode } from "@/lib/operators";
import { useMapStore } from "@/stores/map-store";

interface NetworkMapProps {
  routes: NetworkRoute[];
  isMaintainer: boolean;
}

/** Which layers a click can hit, by mode: drawing and placing own the map. */
function interactiveLayersFor(drawing: boolean, placing: boolean): string[] {
  if (drawing) return [SHAPE_WAYPOINT_LAYER_ID];
  if (placing) return [];
  return ["routes-open", "routes-closed"];
}

export function NetworkMap({ routes, isMaintainer }: Readonly<NetworkMapProps>) {
  const mapRef = useRef<MapRef>(null);
  const mapShellRef = useRef<HTMLDivElement>(null);

  const selectedRouteId = useMapStore((s) => s.selectedRouteId);
  const setSelectedRouteId = useMapStore((s) => s.setSelectedRouteId);
  const hiddenOperators = useMapStore((s) => s.hiddenOperators);
  const toggleOperator = useMapStore((s) => s.toggleOperator);

  const editorDetail = useRouteEditorStore((s) => s.detail);
  const contextMenu = useShapeDrawStore((s) => s.contextMenu);
  const closeContextMenu = useShapeDrawStore((s) => s.closeContextMenu);
  const placing = useStopPlacementStore((s) => s.placing);
  const pickedPoint = useStopPlacementStore((s) => s.picked);
  const pickPoint = useStopPlacementStore((s) => s.pick);

  const { geojson, reload: reloadGeojson } = useNetworkGeojson();
  const { reload: reloadEditor } = useRouteEditorLoader(selectedRouteId);
  // Edits change what is drawn (a colour, a reordered stop list), so the route
  // and the map geometry reload together.
  const reloadEditorDetail = useCallback(() => {
    reloadEditor();
    reloadGeojson();
  }, [reloadEditor, reloadGeojson]);

  const routeById = useMemo(() => new Map(routes.map((r) => [r.id, r])), [routes]);
  const selected = selectedRouteId ? (routeById.get(selectedRouteId) ?? null) : null;

  const isOperatorVisible = useCallback(
    (code: OperatorCode | null) => isOperatorShown(hiddenOperators, code),
    [hiddenOperators],
  );

  /** The visible route line under the cursor, if any. */
  const routeUnderCursor = useCallback(
    (event: MapLayerMouseEvent) => {
      // Opacity-0 lines stay hit-testable — skip hidden agencies (same as the
      // public map).
      const feature = event.features?.find((f) =>
        isOperatorVisible((f.properties?.operatorCode as OperatorCode | null) ?? null),
      );
      const routeId = feature?.properties?.routeId as string | undefined;
      if (!routeId) return null;
      return { routeId, directionId: Number(feature?.properties?.directionId ?? 0) };
    },
    [isOperatorVisible],
  );

  const selectRoute = useCallback(
    (routeId: string) => {
      if (routeId === selectedRouteId) return;
      ga.consoleSelectRoute(routeId);
      setSelectedRouteId(routeId);
    },
    [selectedRouteId, setSelectedRouteId],
  );

  // Picking from the side list always selects, even the current route.
  const selectFromList = useCallback(
    (routeId: string) => {
      ga.consoleSelectRoute(routeId);
      setSelectedRouteId(routeId);
    },
    [setSelectedRouteId],
  );

  // Shape drawing. `useShapeDraw` keeps the snapped preview in step with the
  // points; the controller owns what each map event means in draw mode, so this
  // component only has to branch on the mode and render.
  useShapeDraw();
  const shape = useShapeDrawController(
    editorDetail,
    reloadEditorDetail,
    routeUnderCursor,
    selectRoute,
  );
  const drawing = shape.drawing;

  // The console stacks below xl, which leaves the map too small to draw in.
  const canDraw = useMediaQuery("(min-width: 1280px)");

  // Hover preview — suppressed while drawing.
  const hover = useRouteHover(mapRef, routeById, selectedRouteId, isOperatorVisible, drawing);

  useDraftGuards(selectedRouteId, drawing);
  useMapFocus(mapRef, mapShellRef);
  const selectedStops = useSelectedStops();

  const visibleCodes = useMemo(() => visibleOperatorCodes(hiddenOperators), [hiddenOperators]);
  const routeOpacity = useMemo(
    () => fadeHiddenOperators(visibleCodes, OPEN_ROUTE_OPACITY),
    [visibleCodes],
  );
  const closedRouteOpacity = useMemo(
    () => fadeHiddenOperators(visibleCodes, CLOSED_ROUTE_OPACITY),
    [visibleCodes],
  );

  const onMapClick = (event: MapLayerMouseEvent) => {
    if (contextMenu) closeContextMenu();

    // In draw mode a click places a point and nothing else. Falling through to
    // the selection branch would set selectedRouteId to null the moment the
    // operator clicked off a line, which resets the editor and takes the
    // half-finished drawing with it.
    if (drawing) {
      shape.placeWaypoint(event);
      return;
    }

    // Placing a stop, like drawing, consumes the click whole: falling through
    // would also change the route selection and swap the editor out from under
    // the half-filled create form. Drawing is checked first so a click can only
    // ever resolve to one mode, even if both flags were somehow set.
    if (placing) {
      pickPoint({ lat: event.lngLat.lat, lon: event.lngLat.lng });
      return;
    }

    const hit = routeUnderCursor(event);
    if (hit) ga.consoleSelectRoute(hit.routeId);
    setSelectedRouteId(hit?.routeId ?? null);
  };

  return (
    <div className="flex items-start gap-4 max-xl:flex-col">
      <div className="flex w-90 shrink-0 flex-col gap-3 max-xl:w-full">
        {selected ? (
          <SelectedRouteCard
            route={selected}
            isMaintainer={isMaintainer}
            canDraw={canDraw}
            onChanged={reloadEditorDetail}
          />
        ) : (
          <div className="rounded-xl border border-[#E2E6DE] bg-white p-4 text-[13px] text-[#5C6B5E]">
            Select a route on the map — or search below — to open or close it.
          </div>
        )}
        <RouteSearchPanel
          routes={routes}
          selectedRouteId={selectedRouteId}
          isOperatorVisible={isOperatorVisible}
          onSelect={selectFromList}
        />
      </div>
      <div className="min-w-0 flex-[1_1_620px] rounded-xl border border-[#E2E6DE] bg-white p-4 max-xl:w-full">
        <NetworkLegend
          routes={routes}
          hiddenOperators={hiddenOperators}
          onToggleOperator={toggleOperator}
        />

        <div ref={mapShellRef} className="relative h-[90vh] min-h-100 overflow-hidden rounded-lg">
          <LayersToggleButton />
          <LayersPanel />
          <ShapeDrawToolbar onSave={shape.onSaveShape} onCancel={shape.onCancelShape} />
          {contextMenu && (
            <ShapeContextMenu
              directionLabel={shape.menuDirectionLabel}
              canReset={shape.menuCanReset}
              onEditShape={shape.onEditShapeFromMenu}
              onResetShape={shape.onResetShapeFromMenu}
            />
          )}
          {!geojson && <RoutesLoadingNotice />}
          {/* Loading is covered above; this is the other half — loaded, and
              still nothing to draw. Without it the operator cannot tell a
              permissions problem from a data one. */}
          <MapEmptyNotice
            routeCount={routes.length}
            featureCount={geojson?.features.length ?? null}
          />
          {hover.route && <HoverRouteBadge route={hover.route} />}
          <MapGl
            ref={mapRef}
            initialViewState={{ ...ADDIS_CENTER, zoom: 11 }}
            mapStyle={BASEMAP_STYLE}
            canvasContextAttributes={{ preserveDrawingBuffer: true }}
            interactiveLayerIds={interactiveLayersFor(drawing, placing)}
            // A crosshair says "this click means a coordinate", which is the
            // only cue that the next click will not select a route.
            cursor={placing ? "crosshair" : undefined}
            // A double-click would otherwise drop two waypoints and zoom.
            doubleClickZoom={!drawing}
            onClick={onMapClick}
            onContextMenu={shape.onContextMenu}
            onMouseMove={hover.onMouseMove}
            onMouseLeave={hover.onMouseLeave}
            onMoveStart={contextMenu ? closeContextMenu : undefined}
            style={{ width: "100%", height: "100%" }}
          >
            <PickedStopLayer point={pickedPoint} />
            {geojson && (
              <NetworkRoutesLayers
                geojson={geojson}
                routeOpacity={routeOpacity}
                closedRouteOpacity={closedRouteOpacity}
                hoverRouteId={hover.routeId}
                hoverFilter={hover.filter}
                selectedRouteId={selectedRouteId}
                drawing={drawing}
              />
            )}

            <StopMarkersLayer
              id="hover-stops"
              stops={hover.stops}
              variant="route"
              visible={Boolean(hover.routeId && hover.stops.length && !selectedRouteId)}
              onLine
            />
            <StopMarkersLayer
              id="selected-route-stops"
              stops={selectedStops}
              variant="route"
              visible={selectedStops.length > 0}
              onLine
            />

            <ShapeDrawLayer />
          </MapGl>
        </div>
        <div className="mt-2 text-[11.5px] text-[#7E9182]">
          {drawing
            ? "Click to place a point · right-click a point to remove it · Esc to cancel"
            : "Click a route line to select it, or right-click it to edit its shape"}
        </div>
      </div>
    </div>
  );
}
