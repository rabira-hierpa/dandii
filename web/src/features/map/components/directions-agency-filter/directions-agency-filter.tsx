"use client";

import { AgencyChip } from "@/features/map/components/agency-chip";
import { countForOperator } from "@/features/map/lib/directions-filter";
import { useDirectionsStore } from "@/features/map/stores/directions-store";
import { OPERATOR_CODES } from "@/lib/operators";

/** Narrows the ranked results by operator. Agencies with no results are left out. */
export function DirectionsAgencyFilter() {
  const results = useDirectionsStore((s) => s.results);
  const fallback = useDirectionsStore((s) => s.fallback);
  const operators = useDirectionsStore((s) => s.operators);
  const toggleOperator = useDirectionsStore((s) => s.toggleOperator);

  const hasAny = (results?.length ?? 0) > 0 || (fallback?.length ?? 0) > 0;
  if (!hasAny) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {OPERATOR_CODES.map((code) => {
        const count = countForOperator(code, results, fallback);
        const active = operators.includes(code);
        if (count === 0 && !active) return null;
        return (
          <AgencyChip key={code} code={code} active={active} count={count} onToggle={toggleOperator} />
        );
      })}
    </div>
  );
}
