"use client";

import { useEffect } from "react";
import { useStopPlacementStore } from "@/features/console/stores/stop-placement-store";

/**
 * Escape is the expected way out of a map mode, and without it the only exit
 * is a button the map may be covering on a narrow screen.
 */
export function useEscapeCancelsPlacing(): void {
  const placing = useStopPlacementStore((s) => s.placing);
  const cancelPlacing = useStopPlacementStore((s) => s.cancelPlacing);

  useEffect(() => {
    if (!placing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancelPlacing();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [placing, cancelPlacing]);
}
