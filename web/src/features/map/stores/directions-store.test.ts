import { beforeEach, describe, expect, it } from "vitest";
import { useDirectionsStore } from "@/features/map/stores/directions-store";
import type { DirectionsEndpoints } from "@/features/map/types/directions";
import type { DirectRoute, TransferJourney } from "@/types/map";

const endpoints = {
  from: { id: "f", name: "F", lat: 9, lon: 38.7 },
  to: { id: "t", name: "T", lat: 9.1, lon: 38.8 },
} as DirectionsEndpoints;
const d = (routeId: string, code: "SHEGER" | "ANBESSA") =>
  ({ routeId, operator: { code, name: code, color: "#000" } }) as DirectRoute;
const j = (id: string) =>
  ({ id, primaryOperator: { code: "SHEGER", name: "S", color: "#000" } }) as TransferJourney;

beforeEach(() => useDirectionsStore.setState(useDirectionsStore.getInitialState()));

describe("swap", () => {
  it("exchanges start and destination", () => {
    useDirectionsStore.setState({ from: endpoints.from, to: endpoints.to });
    useDirectionsStore.getState().swap();
    expect(useDirectionsStore.getState().from).toEqual(endpoints.to);
    expect(useDirectionsStore.getState().to).toEqual(endpoints.from);
  });
});

describe("receive", () => {
  it("selects the top direct route and remembers what it was planned for", () => {
    useDirectionsStore.getState().receive({ direct: [d("a", "SHEGER"), d("b", "ANBESSA")], fallback: [], endpoints });
    const s = useDirectionsStore.getState();
    expect(s.selectedRouteId).toBe("a");
    expect(s.endpoints).toEqual(endpoints);
  });

  it("selects the top transfer journey when there is no direct route", () => {
    useDirectionsStore.getState().receive({ direct: [], fallback: [j("1")], endpoints });
    expect(useDirectionsStore.getState().selectedJourneyId).toBe("1");
    expect(useDirectionsStore.getState().selectedRouteId).toBeNull();
  });

  it("does not carry the previous pick into a new plan", () => {
    useDirectionsStore.setState({ selectedRouteId: "old" });
    useDirectionsStore.getState().receive({ direct: [d("new", "SHEGER")], fallback: [], endpoints });
    expect(useDirectionsStore.getState().selectedRouteId).toBe("new");
  });
});

describe("toggleOperator", () => {
  it("moves the selection to a route that survives the filter", () => {
    useDirectionsStore.getState().receive({ direct: [d("a", "SHEGER"), d("b", "ANBESSA")], fallback: [], endpoints });
    useDirectionsStore.getState().toggleOperator("ANBESSA");
    const s = useDirectionsStore.getState();
    expect(s.operators).toEqual(["ANBESSA"]);
    expect(s.selectedRouteId).toBe("b");
  });
});

describe("reset", () => {
  it("clears results and filters but keeps the chosen stops", () => {
    useDirectionsStore.setState({ from: endpoints.from, to: endpoints.to });
    useDirectionsStore.getState().receive({ direct: [d("a", "SHEGER")], fallback: [], endpoints });
    useDirectionsStore.getState().toggleOperator("SHEGER");
    useDirectionsStore.getState().reset();

    const s = useDirectionsStore.getState();
    expect(s.results).toBeNull();
    expect(s.endpoints).toBeNull();
    expect(s.operators).toEqual([]);
    expect(s.from).toEqual(endpoints.from);
  });
});
