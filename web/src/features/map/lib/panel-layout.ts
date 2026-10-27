import type { DetailSource, PanelLayout } from "@/features/map/types/layout";

/**
 * State B (opened from search) is two columns: results beside the detail.
 * State C (opened directly) is one column: detail stacked under the search box.
 */
export function panelLayoutOf(
  collapsed: boolean,
  detailSource: DetailSource | null,
): PanelLayout {
  if (collapsed) return "collapsed";
  return detailSource === "search" ? "two" : "one";
}
