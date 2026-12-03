"use client";

import { DirectionsActions } from "@/features/map/components/directions-actions";
import { DirectionsAgencyFilter } from "@/features/map/components/directions-agency-filter";
import { DirectionsEndpoints } from "@/features/map/components/directions-endpoints";
import { DirectionsResults } from "@/features/map/components/directions-results";
import { useDirectionsPlanner } from "@/features/map/hooks/use-directions-planner";

/** The Directions tab: pick two stops, plan, and browse the ranked results. */
export function DirectionsPanel() {
  const { loading, error, plan } = useDirectionsPlanner();
  return (
    <div className="flex flex-col gap-3">
      <DirectionsEndpoints />
      <DirectionsActions loading={loading} onPlan={plan} />
      <DirectionsAgencyFilter />
      {error && <div className="text-[13px] text-[#D93025]">{error}</div>}
      <DirectionsResults loading={loading} />
    </div>
  );
}
