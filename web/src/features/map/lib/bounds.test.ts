import { describe, expect, it } from "vitest";
import { boundsOf, fitPaddingFor } from "@/features/map/lib/bounds";

describe("boundsOf", () => {
  it("returns the south-west and north-east corners of the points", () => {
    expect(
      boundsOf([
        [38.7, 9.0],
        [38.9, 8.9],
        [38.8, 9.2],
      ]),
    ).toEqual([
      [38.7, 8.9],
      [38.9, 9.2],
    ]);
  });

  it("collapses to the point itself for a single coordinate", () => {
    expect(boundsOf([[38.75, 9.01]])).toEqual([
      [38.75, 9.01],
      [38.75, 9.01],
    ]);
  });
});

describe("fitPaddingFor", () => {
  const desktop = { mobile: false, height: 900 };

  it("leaves the whole lower half free on mobile, where the sheet covers it", () => {
    expect(fitPaddingFor("one", false, { mobile: true, height: 800 })).toEqual({
      top: 90,
      bottom: 400,
      left: 40,
      right: 40,
    });
  });

  it("clears the one-column panel on desktop", () => {
    expect(fitPaddingFor("one", false, desktop).left).toBe(440);
  });

  it("clears both columns when the detail is open beside the results", () => {
    expect(fitPaddingFor("two", false, desktop).left).toBe(840);
  });

  it("adds the library rail width to the open layouts", () => {
    expect(fitPaddingFor("one", true, desktop).left).toBe(488);
    expect(fitPaddingFor("two", true, desktop).left).toBe(888);
  });

  it("ignores the library rail when the panel is collapsed", () => {
    expect(fitPaddingFor("collapsed", true, desktop).left).toBe(40);
  });
});
