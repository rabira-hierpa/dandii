import type { PanelLayout } from "@/features/map/types/layout";

export type LngLat = [number, number];
export type Bounds = [LngLat, LngLat];

export interface FitPadding {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface Viewport {
  mobile: boolean;
  height: number;
}

const MOBILE_MAX_WIDTH_PX = 639;
/** Desktop left-panel widths: collapsed / one column / two columns. */
const PANEL_WIDTH_PX: Record<PanelLayout, number> = {
  collapsed: 40,
  one: 440,
  two: 840,
};
const LIBRARY_RAIL_WIDTH_PX = 48;
const DESKTOP_EDGE_PX = 80;
const MOBILE_TOP_PX = 90;
const MOBILE_SIDE_PX = 40;
const MOBILE_SHEET_RATIO = 0.5;

export function boundsOf(coordinates: LngLat[]): Bounds {
  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;
  for (const [lon, lat] of coordinates) {
    minLon = Math.min(minLon, lon);
    minLat = Math.min(minLat, lat);
    maxLon = Math.max(maxLon, lon);
    maxLat = Math.max(maxLat, lat);
  }
  return [
    [minLon, minLat],
    [maxLon, maxLat],
  ];
}

/**
 * Padding that keeps geometry clear of the sheet (mobile) or panel (desktop),
 * plus the hamburger library rail when it is open.
 */
export function fitPaddingFor(
  layout: PanelLayout,
  libraryRail: boolean,
  viewport: Viewport,
): FitPadding {
  if (viewport.mobile) {
    return {
      top: MOBILE_TOP_PX,
      bottom: Math.round(viewport.height * MOBILE_SHEET_RATIO),
      left: MOBILE_SIDE_PX,
      right: MOBILE_SIDE_PX,
    };
  }
  // A collapsed panel has no rail beside it, so the rail width only applies
  // to the open layouts.
  const rail = libraryRail && layout !== "collapsed" ? LIBRARY_RAIL_WIDTH_PX : 0;
  return {
    top: DESKTOP_EDGE_PX,
    bottom: DESKTOP_EDGE_PX,
    left: PANEL_WIDTH_PX[layout] + rail,
    right: DESKTOP_EDGE_PX,
  };
}

export function currentViewport(): Viewport {
  if (typeof window === "undefined") return { mobile: false, height: 0 };
  return {
    mobile: window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH_PX}px)`).matches,
    height: window.innerHeight,
  };
}

export function fitPadding(
  layout: PanelLayout = "one",
  libraryRail = false,
): FitPadding {
  return fitPaddingFor(layout, libraryRail, currentViewport());
}
