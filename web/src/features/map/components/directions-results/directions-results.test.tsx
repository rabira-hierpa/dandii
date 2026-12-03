// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DirectionsResults } from "@/features/map/components/directions-results";
import { useDirectionsStore } from "@/features/map/stores/directions-store";
import type { DirectRoute, TransferJourney } from "@/types/map";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
  useLocale: () => "en",
}));

const d = (routeId: string, code: "SHEGER" | "ANBESSA" = "SHEGER") =>
  ({
    routeId,
    shortName: routeId.toUpperCase(),
    operator: { code, name: code, color: "#000" },
    board: { id: "bd", name: "Board stop", lat: 0, lon: 0 },
    alight: { id: "al", name: "Alight stop", lat: 0, lon: 0 },
    stops: [],
    walkToBoardMeters: 0,
    walkFromAlightMeters: 0,
    waitSecs: 0,
    inVehicleSecs: 0,
    totalSecs: 0,
    numStops: 0,
  }) as unknown as DirectRoute;
const j = (id: string) =>
  ({
    id,
    primaryOperator: { code: "SHEGER", name: "S", color: "#000" },
    legs: [{ mode: "BUS", routeShortName: id.toUpperCase(), operator: null }],
    totalSecs: 0,
    transfers: 1,
    walkMeters: 0,
  }) as unknown as TransferJourney;

beforeEach(() => useDirectionsStore.setState(useDirectionsStore.getInitialState()));
afterEach(cleanup);

describe("DirectionsResults", () => {
  it("shows nothing before a plan has been made", () => {
    const { container } = render(<DirectionsResults loading={false} />);
    expect(container.textContent).toBe("");
  });

  it("says so when there is neither a direct route nor a transfer journey", () => {
    useDirectionsStore.setState({ results: [], fallback: [] });
    render(<DirectionsResults loading={false} />);
    expect(screen.getByText("noRoute")).toBeTruthy();
  });

  it("does not claim 'no route' while a plan is still loading", () => {
    useDirectionsStore.setState({ results: [], fallback: [] });
    render(<DirectionsResults loading />);
    expect(screen.queryByText("noRoute")).toBeNull();
  });

  it("lists direct routes and selects one on click", () => {
    useDirectionsStore.setState({ results: [d("a"), d("b")], fallback: [] });
    render(<DirectionsResults loading={false} />);
    fireEvent.click(screen.getByText("B"));
    expect(useDirectionsStore.getState().selectedRouteId).toBe("b");
  });

  it("applies the agency filter", () => {
    useDirectionsStore.setState({ results: [d("a", "SHEGER"), d("b", "ANBESSA")], fallback: [], operators: ["ANBESSA"] });
    render(<DirectionsResults loading={false} />);
    expect(screen.queryByText("A")).toBeNull();
    expect(screen.getByText("B")).toBeTruthy();
  });

  it("falls back to transfer journeys, under a heading, only when no direct route exists", () => {
    useDirectionsStore.setState({ results: [], fallback: [j("t1")] });
    render(<DirectionsResults loading={false} />);
    expect(screen.getByText("requiresTransfer")).toBeTruthy();
    fireEvent.click(screen.getByText("T1"));
    expect(useDirectionsStore.getState().selectedJourneyId).toBe("t1");
  });

  it("hides transfer journeys when a direct route exists", () => {
    useDirectionsStore.setState({ results: [d("a")], fallback: [j("t1")] });
    render(<DirectionsResults loading={false} />);
    expect(screen.queryByText("requiresTransfer")).toBeNull();
  });
});
