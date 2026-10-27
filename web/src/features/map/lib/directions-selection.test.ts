import { describe, expect, it } from "vitest";
import { ensureValidSelection } from "@/features/map/lib/directions-selection";
import type { DirectRoute, TransferJourney } from "@/types/map";

const d = (routeId: string, code: "SHEGER" | "ANBESSA") =>
  ({ routeId, operator: { code, name: code, color: "#000" } }) as DirectRoute;
const j = (id: string, code: "SHEGER" | "ANBESSA") =>
  ({ id, primaryOperator: { code, name: code, color: "#000" } }) as TransferJourney;

const base = {
  results: null,
  fallback: null,
  operators: [] as ("SHEGER" | "ANBESSA")[],
  selectedRouteId: null,
  selectedJourneyId: null,
};

describe("ensureValidSelection", () => {
  it("keeps a selection that is still visible", () => {
    const out = ensureValidSelection({ ...base, results: [d("a", "SHEGER"), d("b", "ANBESSA")], selectedRouteId: "b" });
    expect(out.selectedRouteId).toBe("b");
  });

  it("falls to the first visible route when the pick is filtered out", () => {
    const out = ensureValidSelection({
      ...base,
      results: [d("a", "SHEGER"), d("b", "ANBESSA")],
      operators: ["ANBESSA"],
      selectedRouteId: "a",
    });
    expect(out.selectedRouteId).toBe("b");
  });

  it("selects a transfer journey only when no direct route is visible", () => {
    const out = ensureValidSelection({ ...base, results: [], fallback: [j("1", "SHEGER"), j("2", "SHEGER")] });
    expect(out).toEqual({ selectedRouteId: null, selectedJourneyId: "1" });
  });

  it("leaves a stale selection alone when the filter hides everything", () => {
    const out = ensureValidSelection({
      ...base,
      results: [d("a", "SHEGER")],
      operators: ["ANBESSA"],
      selectedRouteId: "a",
    });
    expect(out.selectedRouteId).toBe("a");
  });
});
