import { OPERATOR_CODES, type OperatorCode } from "@/lib/operators";

export const OPEN_ROUTE_OPACITY = 0.75;
export const CLOSED_ROUTE_OPACITY = 0.9;

export function isOperatorShown(
  hidden: OperatorCode[],
  code: OperatorCode | null,
): boolean {
  return !code || !hidden.includes(code);
}

/** Agency codes still on the map; UNKNOWN covers routes with no operator. */
export function visibleOperatorCodes(hidden: OperatorCode[]): string[] {
  return [...OPERATOR_CODES.filter((code) => !hidden.includes(code)), "UNKNOWN"];
}

/**
 * Paint expression that fades hidden agencies to nothing (same behaviour as
 * the public map). Typed as number because MapLibre's paint props are.
 */
export function fadeHiddenOperators(
  visibleCodes: string[],
  shownOpacity: number,
): number {
  return [
    "case",
    ["in", ["coalesce", ["get", "operatorCode"], "UNKNOWN"], ["literal", visibleCodes]],
    shownOpacity,
    0,
  ] as unknown as number;
}
