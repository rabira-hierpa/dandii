// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DirectionsAgencyFilter } from "@/features/map/components/directions-agency-filter";
import { useDirectionsStore } from "@/features/map/stores/directions-store";
import type { DirectRoute } from "@/types/map";

const d = (routeId: string, code: "SHEGER" | "ANBESSA") =>
  ({ routeId, operator: { code, name: code, color: "#000" } }) as DirectRoute;

beforeEach(() => useDirectionsStore.setState(useDirectionsStore.getInitialState()));
afterEach(cleanup);

describe("DirectionsAgencyFilter", () => {
  it("renders nothing before there are results", () => {
    const { container } = render(<DirectionsAgencyFilter />);
    expect(container.firstChild).toBeNull();
  });

  it("offers only agencies that have results, with their counts", () => {
    useDirectionsStore.setState({ results: [d("a", "SHEGER"), d("b", "SHEGER"), d("c", "ANBESSA")], fallback: [] });
    render(<DirectionsAgencyFilter />);
    expect(screen.getByRole("button", { name: /Sheger/ }).textContent).toContain("2");
    expect(screen.getByRole("button", { name: /Anbessa/ }).textContent).toContain("1");
    expect(screen.queryByRole("button", { name: /Alliance/ })).toBeNull();
  });

  it("keeps an active agency visible even when it has no results", () => {
    useDirectionsStore.setState({ results: [d("a", "SHEGER")], fallback: [], operators: ["ANBESSA"] });
    render(<DirectionsAgencyFilter />);
    expect(screen.getByRole("button", { name: /Anbessa/ }).getAttribute("aria-pressed")).toBe("true");
  });

  it("toggles the agency in the store", () => {
    useDirectionsStore.setState({ results: [d("a", "SHEGER")], fallback: [] });
    render(<DirectionsAgencyFilter />);
    fireEvent.click(screen.getByRole("button", { name: /Sheger/ }));
    expect(useDirectionsStore.getState().operators).toEqual(["SHEGER"]);
  });
});
