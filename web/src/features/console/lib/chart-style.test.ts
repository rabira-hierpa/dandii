import { describe, expect, it } from "vitest";
import { shortOperatorName } from "@/features/console/lib/chart-style";

describe("shortOperatorName", () => {
  it("drops the corporate suffixes that crowd an axis", () => {
    expect(shortOperatorName("Minibus Associations")).toBe("Minibus");
    expect(shortOperatorName("Sheger Mass Transport")).toBe("Sheger");
  });

  it("leaves other names alone", () => {
    expect(shortOperatorName("Anbessa City Bus")).toBe("Anbessa City Bus");
  });
});
