import type { OperatorCode } from "@/lib/operators";

interface HoverInput {
  hoveredRouteId: string | null;
  selectedRouteId: string | null;
  hiddenOperators: OperatorCode[];
  operatorByRouteId: ReadonlyMap<string, string | null>;
}

interface ResolvedHover {
  /** Hover that survives the layer toggles (a hidden operator's hover is dropped). */
  visibleHoveredRouteId: string | null;
  /** Hover worth fetching a preview for: visible and not already selected. */
  effectiveHoverId: string | null;
}

export function isOperatorHidden(
  hiddenOperators: OperatorCode[],
  code: string | null | undefined,
): boolean {
  return hiddenOperators.some((hidden) => hidden === code);
}

/**
 * A hover is only effective while its operator layer is toggled on — this also
 * neutralises a stale hover when its layer gets hidden mid-hover.
 */
export function resolveHover({
  hoveredRouteId,
  selectedRouteId,
  hiddenOperators,
  operatorByRouteId,
}: HoverInput): ResolvedHover {
  const operator = hoveredRouteId ? operatorByRouteId.get(hoveredRouteId) : null;
  const visibleHoveredRouteId =
    hoveredRouteId && !isOperatorHidden(hiddenOperators, operator)
      ? hoveredRouteId
      : null;
  const effectiveHoverId =
    visibleHoveredRouteId && visibleHoveredRouteId !== selectedRouteId
      ? visibleHoveredRouteId
      : null;
  return { visibleHoveredRouteId, effectiveHoverId };
}

/** routeId → operatorCode lookup built from the network FeatureCollection. */
export function operatorsByRouteId(
  geojson: GeoJSON.FeatureCollection | null,
): Map<string, string | null> {
  const byId = new Map<string, string | null>();
  for (const feature of geojson?.features ?? []) {
    byId.set(
      feature.properties?.routeId as string,
      (feature.properties?.operatorCode as string | null) ?? null,
    );
  }
  return byId;
}
