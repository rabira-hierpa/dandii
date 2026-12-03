import type { NetworkRoute } from "@/features/console/types/network";

export type RouteClosureState = NetworkRoute["closure"];

export interface StatusStyle {
  background: string;
  color: string;
}

export function statusLabel(closure: RouteClosureState): string {
  if (!closure) return "Open";
  if (closure.kind === "WHOLE_ROUTE") return "Closed";
  return "Partially closed";
}

export function statusStyle(closure: RouteClosureState): StatusStyle {
  if (!closure) return { background: "#DCFCE7", color: "#166534" };
  if (closure.kind === "WHOLE_ROUTE") {
    return { background: "#FEE2E2", color: "#991B1B" };
  }
  return { background: "#FFEDD5", color: "#9A3412" };
}

export interface ClosureCounts {
  open: number;
  closed: number;
  partial: number;
}

export function countClosures(routes: NetworkRoute[]): ClosureCounts {
  let closed = 0;
  let partial = 0;
  for (const route of routes) {
    if (!route.closure) continue;
    if (route.closure.kind === "WHOLE_ROUTE") closed += 1;
    else partial += 1;
  }
  return { open: routes.length - closed - partial, closed, partial };
}
