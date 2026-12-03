"use client";

import { useEffect, type RefObject } from "react";
import type { MapRef } from "react-map-gl/maplibre";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import { useStopPlacementStore } from "@/features/console/stores/stop-placement-store";

const FOCUS_ZOOM = 16;
const FOCUS_DURATION_MS = 700;

/**
 * Moves the operator's attention to the map when something outside it asks:
 * fly to a stop clicked in the Stops tab, and — since the Stops tab sits above
 * the map in the single-column console — scroll the map into view on
 * "Pick on map", so a laptop user isn't left looking at a form with nothing to
 * click.
 */
export function useMapFocus(
  mapRef: RefObject<MapRef | null>,
  shellRef: RefObject<HTMLElement | null>,
): void {
  const focusedStop = useRouteEditorStore((s) => s.focusedStop);
  const placing = useStopPlacementStore((s) => s.placing);

  useEffect(() => {
    if (!focusedStop) return;
    mapRef.current?.getMap().flyTo({
      center: [focusedStop.lon, focusedStop.lat],
      zoom: FOCUS_ZOOM,
      duration: FOCUS_DURATION_MS,
    });
  }, [focusedStop, mapRef]);

  useEffect(() => {
    if (!placing) return;
    // Instant, not smooth: the operator pressed a button to go click the map,
    // so an animation is 400ms of not being able to do the thing they asked
    // for. (Smooth is also a no-op in headless Chromium, so this stays
    // verifiable.)
    shellRef.current?.scrollIntoView({ behavior: "auto", block: "center" });
  }, [placing, shellRef]);
}
