/** Desktop left-panel footprint used when fitting the camera. */
export type PanelLayout = "collapsed" | "one" | "two";

/**
 * How the open detail was reached. "search" shows the two-column layout
 * (results + detail); "direct" (map click, saved route, deep link) stacks the
 * detail under the search box like a Maps POI.
 */
export type DetailSource = "search" | "direct";

export type MapTab = "explore" | "directions";

export type LibrarySection = "saved" | "recent" | "submissions";
