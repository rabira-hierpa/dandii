import { describe, expect, it } from "vitest";
import {
  fadeHiddenOperators,
  isOperatorShown,
  visibleOperatorCodes,
} from "@/features/console/lib/route-opacity";
import { OPERATOR_CODES } from "@/lib/operators";

describe("isOperatorShown", () => {
  it("shows routes without an operator and those not hidden", () => {
    expect(isOperatorShown([OPERATOR_CODES[0]], null)).toBe(true);
    expect(isOperatorShown([OPERATOR_CODES[0]], OPERATOR_CODES[1])).toBe(true);
    expect(isOperatorShown([OPERATOR_CODES[0]], OPERATOR_CODES[0])).toBe(false);
  });
});

describe("visibleOperatorCodes", () => {
  it("excludes hidden agencies and always keeps UNKNOWN", () => {
    const codes = visibleOperatorCodes([OPERATOR_CODES[0]]);
    expect(codes).not.toContain(OPERATOR_CODES[0]);
    expect(codes).toContain(OPERATOR_CODES[1]);
    expect(codes.at(-1)).toBe("UNKNOWN");
  });
});

describe("fadeHiddenOperators", () => {
  it("builds a case expression: shown opacity for visible codes, 0 otherwise", () => {
    const expr = fadeHiddenOperators(["X", "UNKNOWN"], 0.75) as unknown as unknown[];
    expect(expr[0]).toBe("case");
    expect(expr[2]).toBe(0.75);
    expect(expr[3]).toBe(0);
    expect(JSON.stringify(expr[1])).toContain('"literal",["X","UNKNOWN"]');
  });
});
