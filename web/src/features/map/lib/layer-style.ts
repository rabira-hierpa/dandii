import type { ExpressionSpecification, FilterSpecification } from "maplibre-gl";
import { OPERATOR_CODES, type OperatorCode } from "@/lib/operators";

const FADED_OPACITY = 0.18;
const NORMAL_OPACITY = 0.62;
const UNKNOWN_OPERATOR = "UNKNOWN";

/** Operator codes whose lines are drawn. Lines with no operator always are. */
export function visibleOperatorCodes(hiddenOperators: OperatorCode[]): string[] {
  return [
    ...OPERATOR_CODES.filter((code) => !hiddenOperators.includes(code)),
    UNKNOWN_OPERATOR,
  ];
}

/** Fade lines of hidden operators instead of hard-filtering them. */
export function routeOpacityExpression(
  hiddenOperators: OperatorCode[],
  overlayActive: boolean,
): ExpressionSpecification {
  return [
    "case",
    [
      "in",
      ["coalesce", ["get", "operatorCode"], UNKNOWN_OPERATOR],
      ["literal", visibleOperatorCodes(hiddenOperators)],
    ],
    overlayActive ? FADED_OPACITY : NORMAL_OPACITY,
    0,
  ];
}

/** Matches one route, or nothing when no route is hovered. */
export function hoverFilter(routeId: string | null): FilterSpecification {
  return ["==", ["get", "routeId"], routeId ?? ""];
}
