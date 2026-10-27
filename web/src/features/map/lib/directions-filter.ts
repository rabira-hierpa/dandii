import type { OperatorCode } from "@/lib/operators";
import type { DirectRoute, TransferJourney } from "@/types/map";

/** Client-side agency filter over already-ranked results. Empty = all agencies. */
export function filterDirect(
  results: DirectRoute[] | null,
  operators: OperatorCode[],
): DirectRoute[] | null {
  if (!results || operators.length === 0) return results;
  return results.filter((r) => r.operator && operators.includes(r.operator.code));
}

export function filterJourneys(
  journeys: TransferJourney[] | null,
  operators: OperatorCode[],
): TransferJourney[] | null {
  if (!journeys || operators.length === 0) return journeys;
  return journeys.filter(
    (j) => j.primaryOperator && operators.includes(j.primaryOperator.code),
  );
}

/** Result count shown on an agency chip: direct routes if any, else journeys. */
export function countForOperator(
  code: OperatorCode,
  results: DirectRoute[] | null,
  journeys: TransferJourney[] | null,
): number {
  if (results && results.length > 0) {
    return results.filter((r) => r.operator?.code === code).length;
  }
  return (journeys ?? []).filter((j) => j.primaryOperator?.code === code).length;
}
