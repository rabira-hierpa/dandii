import { describe, expect, it } from "vitest";
import {
  firstError,
  orderStops,
  parseCoordinates,
  renameDiff,
  reorderedIds,
} from "@/features/console/lib/stop-edit";
import type { RouteStopRow } from "@/features/console/types/console";

const stop = (id: string, name = id, nameAm: string | null = null) =>
  ({ id, name, nameAm, lat: 9, lon: 38 }) as RouteStopRow;

const STOPS = [stop("a"), stop("b"), stop("c")];

describe("orderStops", () => {
  it("is the server order when nothing is being dragged", () => {
    expect(orderStops(STOPS, null)).toBe(STOPS);
  });

  it("follows the drag order", () => {
    expect(orderStops(STOPS, ["c", "a", "b"]).map((s) => s.id)).toEqual(["c", "a", "b"]);
  });

  it("ignores a drag order that no longer matches the server's stops", () => {
    expect(orderStops(STOPS, ["c", "a"])).toBe(STOPS);
    expect(orderStops(STOPS, ["c", "a", "gone"])).toBe(STOPS);
  });
});

describe("reorderedIds", () => {
  it("moves a stop down and up", () => {
    expect(reorderedIds(STOPS, "a", "c")).toEqual(["b", "c", "a"]);
    expect(reorderedIds(STOPS, "c", "a")).toEqual(["c", "a", "b"]);
  });

  it("does nothing for a drop outside the list, on itself, or on an unknown stop", () => {
    expect(reorderedIds(STOPS, "a", null)).toBeNull();
    expect(reorderedIds(STOPS, "a", "a")).toBeNull();
    expect(reorderedIds(STOPS, "a", "zzz")).toBeNull();
    expect(reorderedIds(STOPS, "zzz", "a")).toBeNull();
  });

  it("does not mutate the input", () => {
    reorderedIds(STOPS, "a", "c");
    expect(STOPS.map((s) => s.id)).toEqual(["a", "b", "c"]);
  });
});

describe("renameDiff", () => {
  const current = stop("a", "Mexico", "ሜክሲኮ");

  it("detects no change", () => {
    const d = renameDiff({ name: " Mexico ", nameAm: "ሜክሲኮ" }, current);
    expect(d).toMatchObject({ nameChanged: false, nameAmChanged: false });
  });

  it("detects each name changing on its own", () => {
    expect(renameDiff({ name: "Megenagna", nameAm: "ሜክሲኮ" }, current)).toMatchObject({
      nameChanged: true,
      nameAmChanged: false,
      name: "Megenagna",
    });
    expect(renameDiff({ name: "Mexico", nameAm: "መገናኛ" }, current)).toMatchObject({
      nameChanged: false,
      nameAmChanged: true,
    });
  });

  it("never treats a blank English name as a rename, but a blank Amharic name clears", () => {
    const d = renameDiff({ name: "  ", nameAm: "" }, current);
    expect(d.nameChanged).toBe(false);
    expect(d.nameAmChanged).toBe(true);
  });

  it("treats a missing Amharic name as empty", () => {
    expect(renameDiff({ name: "Mexico", nameAm: "" }, stop("a", "Mexico", null)).nameAmChanged).toBe(false);
  });
});

describe("parseCoordinates", () => {
  it("parses finite numbers", () => {
    expect(parseCoordinates("9.01", "38.75")).toEqual({ lat: 9.01, lon: 38.75 });
  });

  it("rejects text and infinities", () => {
    expect(parseCoordinates("abc", "38")).toBeNull();
    expect(parseCoordinates("9", "Infinity")).toBeNull();
  });

  it("treats an empty box as 0, as Number() does", () => {
    // Documents the behaviour the form inherits: blank is 0, not missing.
    expect(parseCoordinates("", "")).toEqual({ lat: 0, lon: 0 });
  });
});

describe("firstError", () => {
  it("skips results that did not run and succeeded ones", () => {
    expect(firstError([null, { ok: true }])).toBeNull();
  });

  it("returns the first failure's message", () => {
    expect(firstError([{ ok: true }, { ok: false, error: "No" }, { ok: false, error: "Later" }])).toBe("No");
  });

  it("has a fallback message", () => {
    expect(firstError([{ ok: false }])).toBe("Something went wrong");
  });
});
