import type { NetworkRoute } from "@/features/console/types/network";
import type { OperatorCode } from "@/lib/operators";

export const PANEL_ROUTE_LIMIT = 30;

/**
 * What the side panel lists: matches for the search text, or — with no text —
 * the routes that are currently closed. Hidden agencies never appear.
 */
export function panelRoutesFor(
  routes: NetworkRoute[],
  search: string,
  isOperatorVisible: (code: OperatorCode | null) => boolean,
): NetworkRoute[] {
  const q = search.trim().toLowerCase();
  const visible = routes.filter((r) => isOperatorVisible(r.operatorCode));
  const source = q
    ? visible.filter(
        (r) =>
          r.shortName.toLowerCase().includes(q) ||
          r.longName.toLowerCase().includes(q),
      )
    : visible.filter((r) => r.closure);
  return source.slice(0, PANEL_ROUTE_LIMIT);
}
