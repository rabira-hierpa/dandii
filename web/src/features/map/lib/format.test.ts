import { describe, expect, it } from "vitest";
import { formatMinutes } from "@/features/map/lib/format";

describe("formatMinutes", () => {
  it("rounds seconds to whole minutes under an hour", () => {
    expect(formatMinutes(0)).toBe("0 min");
    expect(formatMinutes(89)).toBe("1 min");
    expect(formatMinutes(59 * 60)).toBe("59 min");
  });

  it("switches to hours and minutes at sixty", () => {
    expect(formatMinutes(60 * 60)).toBe("1 h 0 min");
    expect(formatMinutes(95 * 60)).toBe("1 h 35 min");
  });
});
