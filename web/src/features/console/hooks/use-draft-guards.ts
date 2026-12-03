"use client";

import { useEffect } from "react";
import { useShapeDrawStore } from "@/features/console/stores/shape-draw-store";

/**
 * Two protections around an in-progress shape drawing.
 *
 * Leaving a route abandons any drawing on it. `resetForRoute` already wipes the
 * editor, so the draw store has to follow or a stale draft would be painted
 * over the next route's line. The draft only — right-clicking an unselected
 * route selects it AND opens the menu, so clearing the menu here would close it
 * in the tick it opened.
 *
 * Closing the tab mid-draw loses work the server has never seen, so ask first.
 */
export function useDraftGuards(
  selectedRouteId: string | null,
  drawing: boolean,
): void {
  const resetDraft = useShapeDrawStore((s) => s.resetDraft);
  const waypointCount = useShapeDrawStore((s) => s.waypoints.length);

  useEffect(() => {
    resetDraft();
  }, [selectedRouteId, resetDraft]);

  useEffect(() => {
    if (!drawing || waypointCount === 0) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [drawing, waypointCount]);
}
