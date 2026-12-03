import { describe, expect, it } from "vitest";
import {
  hoverFilter,
  routeOpacityExpression,
  visibleOperatorCodes,
} from "@/features/map/lib/layer-style";

describe("visibleOperatorCodes", () => {
  it("always keeps UNKNOWN so operator-less lines are never hidden", () => {
    expect(visibleOperatorCodes([])).toContain("UNKNOWN");
    expect(visibleOperatorCodes(["SHEGER"])).toContain("UNKNOWN");
  });

  it("omits hidden operators", () => {
    expect(visibleOperatorCodes(["SHEGER"])).not.toContain("SHEGER");
    expect(visibleOperatorCodes([])).toContain("SHEGER");
  });
});

describe("routeOpacityExpression", () => {
  it("fades every line while an overlay (hover, detail, directions) is active", () => {
    const [, , visible] = routeOpacityExpression([], true) as [string, unknown, number, number];
    expect(visible).toBe(0.18);
  });

  it("uses the normal opacity otherwise, and 0 for hidden operators", () => {
    const [, , visible, hidden] = routeOpacityExpression([], false) as [string, unknown, number, number];
    expect(visible).toBe(0.62);
    expect(hidden).toBe(0);
  });
});

describe("hoverFilter", () => {
  it("matches the hovered route", () => {
    expect(hoverFilter("r1")).toEqual(["==", ["get", "routeId"], "r1"]);
  });

  it("matches no route when nothing is hovered", () => {
    expect(hoverFilter(null)).toEqual(["==", ["get", "routeId"], ""]);
  });
});
