"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createStop,
  deleteStop,
  renameStop,
  reorderRouteStops,
  setStopNameAm,
} from "@/actions/stop-edit";
import {
  firstError,
  parseCoordinates,
  renameDiff,
  type StopDraft,
} from "@/features/console/lib/stop-edit";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import type { RouteStopRow } from "@/features/console/types/console";

interface StopActionsContext {
  routeId: string;
  directionId: number;
  /** Stops currently on this direction; a new stop goes after them. */
  stopCount: number;
  onChanged: () => void;
}

export interface NewStopInput {
  name: string;
  latText: string;
  lonText: string;
}

/**
 * Every write the Stops tab can make. Each reports in the editor's banner and
 * refetches the route (and map) on success. `onSettled` / `onDone` let the
 * caller drop local draft state once the outcome is known.
 */
export function useStopActions(ctx: StopActionsContext) {
  const router = useRouter();
  const setFeedback = useRouteEditorStore((s) => s.setFeedback);
  const [isPending, startTransition] = useTransition();

  const refresh = () => {
    ctx.onChanged();
    router.refresh();
  };

  /** `onSettled` runs either way: a rejected reorder must snap back too. */
  const reorder = (stopIds: string[], onSettled: () => void) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await reorderRouteStops({
        routeId: ctx.routeId,
        directionId: ctx.directionId,
        stopIds,
      });
      onSettled();
      if (!result.ok) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      setFeedback({ kind: "ok", message: "Stop order saved" });
      refresh();
    });
  };

  const rename = (stop: RouteStopRow, draft: StopDraft, onDone: () => void) => {
    const diff = renameDiff(draft, stop);
    if (!diff.nameChanged && !diff.nameAmChanged) {
      onDone();
      return;
    }
    setFeedback(null);
    startTransition(async () => {
      const [nameResult, nameAmResult] = await Promise.all([
        diff.nameChanged ? renameStop({ stopId: stop.id, name: diff.name }) : null,
        diff.nameAmChanged
          ? setStopNameAm({ stopId: stop.id, nameAm: diff.nameAm === "" ? null : diff.nameAm })
          : null,
      ]);
      const error = firstError([nameResult, nameAmResult]);
      if (error) {
        setFeedback({ kind: "error", message: error });
        return;
      }
      setFeedback({
        kind: "ok",
        message: diff.nameChanged ? `Renamed to “${diff.name}”` : "Amharic name saved",
      });
      onDone();
      refresh();
    });
  };

  const remove = (stop: RouteStopRow) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteStop({ stopId: stop.id });
      if (!result.ok) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      setFeedback({ kind: "ok", message: `${stop.name} removed` });
      refresh();
    });
  };

  const create = (input: NewStopInput, onDone: () => void) => {
    setFeedback(null);
    const point = parseCoordinates(input.latText, input.lonText);
    if (!point) {
      setFeedback({ kind: "error", message: "Enter a latitude and longitude" });
      return;
    }
    const name = input.name.trim();
    startTransition(async () => {
      const result = await createStop({
        name,
        lat: point.lat,
        lon: point.lon,
        routeId: ctx.routeId,
        directionId: ctx.directionId === 1 ? 1 : 0,
        sequence: ctx.stopCount + 1,
      });
      if (!result.ok) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      setFeedback({
        kind: "ok",
        message: result.data.addedToRoute
          ? `${name} added at the end of this direction`
          : `${name} created, but this direction has no trips to add it to`,
      });
      onDone();
      refresh();
    });
  };

  return { isPending, reorder, rename, remove, create };
}
