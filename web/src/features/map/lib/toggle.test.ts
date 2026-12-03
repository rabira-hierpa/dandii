import { describe, expect, it } from "vitest";
import { toggled } from "@/features/map/lib/toggle";

describe("toggled", () => {
  it("adds an item that is missing", () => {
    expect(toggled(["a"], "b")).toEqual(["a", "b"]);
  });

  it("removes an item that is present", () => {
    expect(toggled(["a", "b"], "a")).toEqual(["b"]);
  });

  it("does not mutate its input", () => {
    const input = ["a"];
    toggled(input, "b");
    expect(input).toEqual(["a"]);
  });
});
