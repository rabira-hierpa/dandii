import type { RouteHoverPreview } from "@/types/map";

/** Hover previews already fetched this session, keyed by route id. */
export const routeHoverCache = new Map<string, RouteHoverPreview>();
