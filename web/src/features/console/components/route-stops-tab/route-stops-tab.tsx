"use client";

import { DirectionSelect } from "@/features/console/components/direction-select";
import { NewStopPanel } from "@/features/console/components/new-stop-panel";
import { StopsList } from "@/features/console/components/stops-list";
import { useEscapeCancelsPlacing } from "@/features/console/hooks/use-escape-cancels-placing";
import { useStopActions } from "@/features/console/hooks/use-stop-actions";
import { useStopList } from "@/features/console/hooks/use-stop-list";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import type { RouteEditorDetail } from "@/features/console/types/console";

interface RouteStopsTabProps {
  readonly detail: RouteEditorDetail;
  readonly onChanged: () => void;
}

export function RouteStopsTab({ detail, onChanged }: RouteStopsTabProps) {
  const directionId = useRouteEditorStore((s) => s.directionId);
  const setDirectionId = useRouteEditorStore((s) => s.setDirectionId);
  const focusStop = useRouteEditorStore((s) => s.focusStop);

  useEscapeCancelsPlacing();

  const stopCount = detail.stopsByDirection[directionId]?.length ?? 0;
  const actions = useStopActions({ routeId: detail.id, directionId, stopCount, onChanged });
  const { stops, onDragEnd } = useStopList(detail, directionId, actions);
  const direction = detail.directions.find((d) => d.directionId === directionId);

  return (
    <div className="flex flex-col gap-2.5">
      <DirectionSelect
        directions={detail.directions}
        directionId={directionId}
        onChange={setDirectionId}
      />

      <NewStopPanel isPending={actions.isPending} onCreate={actions.create} />

      <div className="text-[11.5px] font-semibold tracking-wide text-[#5C6B5E] uppercase">
        Stops ({stops.length})
        {direction?.shapePoints ? (
          <span className="ml-1.5 font-normal normal-case">
            · {direction.shapePoints} shape points
          </span>
        ) : null}
      </div>

      <StopsList
        stops={stops}
        disabled={actions.isPending}
        onDragEnd={onDragEnd}
        onRename={actions.rename}
        onDelete={actions.remove}
        onFocusOnMap={(stop) => focusStop({ id: stop.id, lat: stop.lat, lon: stop.lon })}
      />
    </div>
  );
}
