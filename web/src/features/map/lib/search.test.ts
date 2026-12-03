import { describe, expect, it } from "vitest";
import { isSearchQuery } from "@/features/map/lib/search";

describe("isSearchQuery", () => {
  it("rejects text shorter than two characters once trimmed", () => {
    expect(isSearchQuery("")).toBe(false);
    expect(isSearchQuery("a")).toBe(false);
    expect(isSearchQuery("  a  ")).toBe(false);
  });

  it("accepts two or more characters", () => {
    expect(isSearchQuery("ab")).toBe(true);
    expect(isSearchQuery(" Bole ")).toBe(true);
  });
});
