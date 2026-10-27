import { describe, expect, it } from "vitest";
import {
  countForOperator,
  filterDirect,
  filterJourneys,
} from "@/features/map/lib/directions-filter";
import type { DirectRoute, TransferJourney } from "@/types/map";

function direct(routeId: string, code: "SHEGER" | "ANBESSA" | null): DirectRoute {
  return {
    routeId,
    operator: code ? { code, name: code, color: "#000" } : null,
  } as DirectRoute;
}

function journey(id: string, code: "SHEGER" | "ANBESSA" | null): TransferJourney {
  return {
    id,
    primaryOperator: code ? { code, name: code, color: "#000" } : null,
  } as TransferJourney;
}

describe("filterDirect", () => {
  const results = [direct("a", "SHEGER"), direct("b", "ANBESSA"), direct("c", null)];

  it("returns everything when no agency is chosen", () => {
    expect(filterDirect(results, [])).toBe(results);
  });

  it("keeps only the chosen agencies, dropping operator-less routes", () => {
    expect(filterDirect(results, ["SHEGER"])?.map((r) => r.routeId)).toEqual(["a"]);
  });

  it("passes null through", () => {
    expect(filterDirect(null, ["SHEGER"])).toBeNull();
  });
});

describe("filterJourneys", () => {
  it("filters by primary operator", () => {
    const journeys = [journey("1", "SHEGER"), journey("2", "ANBESSA")];
    expect(filterJourneys(journeys, ["ANBESSA"])?.map((j) => j.id)).toEqual(["2"]);
  });
});

describe("countForOperator", () => {
  it("counts direct routes when there are any", () => {
    const results = [direct("a", "SHEGER"), direct("b", "SHEGER")];
    expect(countForOperator("SHEGER", results, [journey("1", "SHEGER")])).toBe(2);
  });

  it("falls back to counting journeys when there are no direct routes", () => {
    expect(countForOperator("SHEGER", [], [journey("1", "SHEGER")])).toBe(1);
    expect(countForOperator("SHEGER", null, null)).toBe(0);
  });
});
