// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { RouteStopList } from "@/features/map/components/route-stop-list";
import type { DirectRoute } from "@/types/map";

vi.mock("next-intl", () => ({ useLocale: () => "en" }));
afterEach(cleanup);

const stops = [
  { id: "a", name: "First", lat: 0, lon: 0 },
  { id: "b", name: "Middle", lat: 0, lon: 0 },
  { id: "c", name: "Last", lat: 0, lon: 0 },
] as DirectRoute["stops"];

describe("RouteStopList", () => {
  it("lists the stops in ride order", () => {
    render(<RouteStopList stops={stops} />);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["First", "Middle", "Last"]);
  });

  it("emphasises the boarding and alighting stops over those between", () => {
    render(<RouteStopList stops={stops} />);
    expect(screen.getByText("First").className).toContain("font-semibold");
    expect(screen.getByText("Last").className).toContain("font-semibold");
    expect(screen.getByText("Middle").className).not.toContain("font-semibold");
  });

  it("copes with a ride that has a single stop", () => {
    render(<RouteStopList stops={stops.slice(0, 1)} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });
});
