import type { RouteStopRow } from "@/features/console/types/console";

/**
 * The list the operator sees: the server's order, unless a drag is waiting on
 * its round trip. A drag order that no longer matches the server's stops (one
 * was added or removed meanwhile) is ignored rather than trusted.
 */
export function orderStops(
  serverStops: RouteStopRow[],
  dragOrder: string[] | null,
): RouteStopRow[] {
  if (!dragOrder) return serverStops;
  const byId = new Map(serverStops.map((s) => [s.id, s]));
  const ordered = dragOrder
    .map((id) => byId.get(id))
    .filter((s): s is RouteStopRow => s !== undefined);
  return ordered.length === serverStops.length ? ordered : serverStops;
}

/** Stop ids after moving `activeId` onto `overId`'s slot, or null if nothing moves. */
export function reorderedIds(
  stops: RouteStopRow[],
  activeId: string,
  overId: string | null,
): string[] | null {
  if (overId === null || activeId === overId) return null;
  const from = stops.findIndex((s) => s.id === activeId);
  const to = stops.findIndex((s) => s.id === overId);
  if (from < 0 || to < 0) return null;
  const ids = stops.map((s) => s.id);
  const [moved] = ids.splice(from, 1);
  ids.splice(to, 0, moved);
  return ids;
}

export interface StopDraft {
  name: string;
  nameAm: string;
}

export interface RenameDiff {
  name: string;
  nameAm: string;
  nameChanged: boolean;
  nameAmChanged: boolean;
}

/**
 * What an edit actually changes. A blank English name is never a rename (the
 * field is required); a blank Amharic name clears it.
 */
export function renameDiff(draft: StopDraft, stop: RouteStopRow): RenameDiff {
  const name = draft.name.trim();
  const nameAm = draft.nameAm.trim();
  return {
    name,
    nameAm,
    nameChanged: name !== "" && name !== stop.name,
    nameAmChanged: nameAm !== (stop.nameAm ?? ""),
  };
}

export interface Coordinates {
  lat: number;
  lon: number;
}

/** Both coordinates, or null if either is not a finite number. */
export function parseCoordinates(latText: string, lonText: string): Coordinates | null {
  const lat = Number(latText);
  const lon = Number(lonText);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return { lat, lon };
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

/** The first failure among results that may not have run (null). */
export function firstError(results: (ActionResult | null)[]): string | null {
  for (const result of results) {
    if (result && result.ok === false) return result.error ?? "Something went wrong";
  }
  return null;
}
