import { describe, expect, it } from "vitest";
import { panelLayoutOf } from "@/features/map/lib/panel-layout";

describe("panelLayoutOf", () => {
  it("collapses whatever is open", () => {
    expect(panelLayoutOf(true, "search")).toBe("collapsed");
  });

  it("uses two columns for a detail opened from search (State B)", () => {
    expect(panelLayoutOf(false, "search")).toBe("two");
  });

  it("uses one column for a direct open (State C) and for no detail", () => {
    expect(panelLayoutOf(false, "direct")).toBe("one");
    expect(panelLayoutOf(false, null)).toBe("one");
  });
});
