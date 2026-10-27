"use client";

import { useMemo, useState } from "react";
import type { DragEndEvent } from "@dnd-kit/core";
import type { useStopActions } from "@/features/console/hooks/use-stop-actions";
import { orderStops, reorderedIds } from "@/features/console/lib/stop-edit";
import type { RouteEditorDetail, RouteStopRow } from "@/features/console/types/console";

/**
 * The stops shown for one direction, with the optimistic order a drag leaves
 * behind. The optimistic order is dropped as soon as the server answers, so a
 * rejected reorder snaps back to the truth rather than lying about having saved.
 */
export function useStopList(
  detail: RouteEditorDetail,
  directionId: number,
  actions: Pick<ReturnType<typeof useStopActions>, "reorder">,
): { stops: RouteStopRow[]; onDragEnd: (event: DragEndEvent) => void } {
  const [dragOrder, setDragOrder] = useState<string[] | null>(null);

  const stops = useMemo(
    // Indexed inside the memo: `?? []` allocates a fresh array every render, so
    // hoisting it would change the dependency on each pass and defeat the memo.
    () => orderStops(detail.stopsByDirection[directionId] ?? [], dragOrder),
    [dragOrder, detail.stopsByDirection, directionId],
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const next = reorderedIds(stops, String(active.id), over ? String(over.id) : null);
    if (!next) return;
    setDragOrder(next);
    actions.reorder(next, () => setDragOrder(null));
  };

  return { stops, onDragEnd };
}
