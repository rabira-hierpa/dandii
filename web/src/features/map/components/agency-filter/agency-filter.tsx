"use client";

import { AgencyChip } from "@/features/map/components/agency-chip";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { ga } from "@/lib/gtag";
import { OPERATOR_CODES, type OperatorCode } from "@/lib/operators";

/** Agency chips that narrow search results server-side, so the result cap goes to the chosen agencies. */
export function AgencyFilter() {
  const operatorFilter = useExploreStore((s) => s.operatorFilter);
  const toggleOperatorFilter = useExploreStore((s) => s.toggleOperatorFilter);

  const handleToggle = (code: OperatorCode) => {
    toggleOperatorFilter(code);
    ga.filterAgency("explore", useExploreStore.getState().operatorFilter);
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      {OPERATOR_CODES.map((code) => (
        <AgencyChip key={code} code={code} active={operatorFilter.includes(code)} onToggle={handleToggle} />
      ))}
    </div>
  );
}
