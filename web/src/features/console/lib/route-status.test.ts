import { describe, expect, it } from "vitest";
import {
  countClosures,
  statusLabel,
  statusStyle,
} from "@/features/console/lib/route-status";
import type { NetworkRoute } from "@/features/console/types/network";

function route(kind: "WHOLE_ROUTE" | "SEVERED" | null, id = "r"): NetworkRoute {
  return {
    id,
    shortName: id,
    longName: id,
    operatorCode: null,
    closure: kind
      ? {
          id: `c-${id}`,
          reason: "MAINTENANCE",
          note: null,
          endsAt: "2026-01-01",
          kind,
          fromStopId: null,
          toStopId: null,
        }
      : null,
  };
}

describe("statusLabel / statusStyle", () => {
  it("labels open, closed and partially closed routes", () => {
    expect(statusLabel(null)).toBe("Open");
    expect(statusLabel(route("WHOLE_ROUTE").closure)).toBe("Closed");
    expect(statusLabel(route("SEVERED").closure)).toBe("Partially closed");
  });

  it("uses a distinct colour pair for each state", () => {
    const styles = [
      statusStyle(null),
      statusStyle(route("WHOLE_ROUTE").closure),
      statusStyle(route("SEVERED").closure),
    ].map((s) => s.background);
    expect(new Set(styles).size).toBe(3);
  });
});

describe("countClosures", () => {
  it("counts open, closed and partial routes", () => {
    const routes = [route(null, "a"), route("WHOLE_ROUTE", "b"), route("SEVERED", "c"), route("SEVERED", "d")];
    expect(countClosures(routes)).toEqual({ open: 1, closed: 1, partial: 2 });
  });

  it("is all zeros for no routes", () => {
    expect(countClosures([])).toEqual({ open: 0, closed: 0, partial: 0 });
  });
});
