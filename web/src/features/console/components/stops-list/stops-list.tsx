"use client";

import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableStopRow } from "@/features/console/components/sortable-stop-row";
import type { StopDraft } from "@/features/console/lib/stop-edit";
import type { RouteStopRow } from "@/features/console/types/console";

interface StopsListProps {
  stops: RouteStopRow[];
  disabled: boolean;
  onDragEnd: (event: DragEndEvent) => void;
  onRename: (stop: RouteStopRow, draft: StopDraft, onDone: () => void) => void;
  onDelete: (stop: RouteStopRow) => void;
  onFocusOnMap: (stop: RouteStopRow) => void;
}

interface Editing extends StopDraft {
  id: string;
}

export function StopsList({
  stops,
  disabled,
  onDragEnd,
  onRename,
  onDelete,
  onFocusOnMap,
}: Readonly<StopsListProps>) {
  // The row being edited and its draft. Nothing else reads it.
  const [editing, setEditing] = useState<Editing | null>(null);

  const sensors = useSensors(
    // 6px so a click on Edit/× isn't swallowed as a micro-drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const patchDraft = (patch: Partial<StopDraft>) =>
    setEditing((current) => (current ? { ...current, ...patch } : current));

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={stops.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          <ol className="flex max-h-[46vh] flex-col gap-1 overflow-y-auto">
            {stops.map((stop, i) => {
              const isEditing = editing?.id === stop.id;
              return (
                <SortableStopRow
                  key={stop.id}
                  stop={stop}
                  position={i + 1}
                  editing={isEditing}
                  draftName={isEditing ? editing.name : ""}
                  draftNameAm={isEditing ? editing.nameAm : ""}
                  disabled={disabled}
                  onDraftChange={(name) => patchDraft({ name })}
                  onDraftAmChange={(nameAm) => patchDraft({ nameAm })}
                  onStartEdit={() =>
                    setEditing({ id: stop.id, name: stop.name, nameAm: stop.nameAm ?? "" })
                  }
                  onCommitEdit={() =>
                    editing && onRename(stop, editing, () => setEditing(null))
                  }
                  onCancelEdit={() => setEditing(null)}
                  onDelete={() => onDelete(stop)}
                  onFocusOnMap={() => onFocusOnMap(stop)}
                />
              );
            })}
            {stops.length === 0 && (
              <li className="py-3 text-center text-[12.5px] text-[#7E9182]">
                No stops on this direction.
              </li>
            )}
          </ol>
        </SortableContext>
      </DndContext>

      {stops.length > 1 && (
        <p className="text-[11px] text-[#7E9182]">
          Drag the handle to reorder. Times stay with the position, not the stop — a run
          reaches its 5th call at the same time whichever stop that is.
        </p>
      )}
    </>
  );
}
