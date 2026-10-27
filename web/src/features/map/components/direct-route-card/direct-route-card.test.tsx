// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DirectRouteCard } from "@/features/map/components/direct-route-card";
import type { DirectRoute } from "@/types/map";

vi.mock("next-intl", () => ({ useLocale: () => "en" }));
afterEach(cleanup);

function route(over: Partial<DirectRoute> = {}): DirectRoute {
  return {
    routeId: "r1",
    shortName: "SH096",
    operator: { code: "SHEGER", name: "Sheger Mass Transport", color: "#15803D" },
    board: { id: "b", name: "Megenagna", lat: 0, lon: 0 },
    alight: { id: "a", name: "Bole", lat: 0, lon: 0 },
    stops: [
      { id: "b", name: "Megenagna", lat: 0, lon: 0 },
      { id: "a", name: "Bole", lat: 0, lon: 0 },
    ],
    walkToBoardMeters: 100,
    walkFromAlightMeters: 50,
    numStops: 2,
    inVehicleSecs: 660,
    waitSecs: 600,
    walkSecs: 120,
    totalSecs: 1620,
    rideKm: 5,
    fareEtb: 15,
    closed: false,
    ...over,
  } as DirectRoute;
}

describe("DirectRouteCard", () => {
  it("summarises the ride", () => {
    render(<DirectRouteCard route={route()} active={false} onClick={vi.fn()} />);
    expect(screen.getByText("SH096")).toBeTruthy();
    expect(screen.getByText("27 min")).toBeTruthy();
    expect(screen.getByText("11 min ride")).toBeTruthy();
    expect(screen.getByText("150 m walk")).toBeTruthy();
    expect(screen.getByText("every ~20 min")).toBeTruthy();
    expect(screen.getByText("≈ 15 ETB")).toBeTruthy();
  });

  it("omits the walk and the fare when there are none", () => {
    render(
      <DirectRouteCard
        route={route({ walkToBoardMeters: 0, walkFromAlightMeters: 0, fareEtb: null })}
        active={false}
        onClick={vi.fn()}
      />,
    );
    expect(screen.queryByText(/m walk/)).toBeNull();
    expect(screen.queryByText(/ETB/)).toBeNull();
  });

  it("flags a closed route", () => {
    render(<DirectRouteCard route={route({ closed: true })} active={false} onClick={vi.fn()} />);
    expect(screen.getByText("Closed")).toBeTruthy();
  });

  it("lists the stops only while selected", () => {
    const { rerender } = render(<DirectRouteCard route={route()} active={false} onClick={vi.fn()} />);
    expect(screen.queryByRole("list")).toBeNull();
    rerender(<DirectRouteCard route={route()} active onClick={vi.fn()} />);
    expect(screen.getByRole("list")).toBeTruthy();
  });

  it("selects on click", () => {
    const onClick = vi.fn();
    render(<DirectRouteCard route={route()} active={false} onClick={onClick} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalled();
  });
});
