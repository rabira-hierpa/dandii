"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import type { RouteEditorDetail } from "@/features/console/types/console";

/**
 * Loads the editor payload for the selected route into the editor store (the
 * tabs read it from there) and clears the store when nothing is selected.
 * `reload` re-reads the same route after an edit.
 */
export function useRouteEditorLoader(selectedRouteId: string | null): {
  reload: () => void;
} {
  const setDetail = useRouteEditorStore((s) => s.setDetail);
  const setLoading = useRouteEditorStore((s) => s.setDetailLoading);
  const resetForRoute = useRouteEditorStore((s) => s.resetForRoute);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!selectedRouteId) {
      resetForRoute();
      return;
    }
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setLoading(true);
    });
    fetch(`/api/console/routes/${selectedRouteId}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: RouteEditorDetail | null) => {
        if (!cancelled) setDetail(data);
      })
      .catch(() => {
        if (!cancelled) setDetail(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedRouteId, reloadKey, resetForRoute, setDetail, setLoading]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  return { reload };
}
