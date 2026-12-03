// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { JourneyCard } from "@/features/map/components/journey-card";
import type { TransferJourney } from "@/types/map";

afterEach(cleanup);

function journey(over: Partial<TransferJourney> = {}): TransferJourney {
  return {
    id: "j1",
    totalSecs: 3300,
    walkMeters: 240,
    transfers: 1,
    fareEtb: 20,
    primaryOperator: { code: "SHEGER", name: "Sheger", color: "#15803D" },
    legs: [
      { mode: "WALK", routeShortName: null, operator: null },
      { mode: "BUS", routeShortName: "SH01", operator: { color: "#15803D" } },
      { mode: "BUS", routeShortName: null, operator: null },
    ],
    ...over,
  } as unknown as TransferJourney;
}

describe("JourneyCard", () => {
  it("shows one badge per transit leg, naming a leg by its mode when it has no route name", () => {
    render(<JourneyCard journey={journey()} active={false} onClick={vi.fn()} />);
    expect(screen.getByText("SH01")).toBeTruthy();
    expect(screen.getByText("BUS")).toBeTruthy();
    expect(screen.queryByText("WALK")).toBeNull();
  });

  it("shows time, transfers, walk and fare", () => {
    render(<JourneyCard journey={journey()} active={false} onClick={vi.fn()} />);
    expect(screen.getByText("55 min")).toBeTruthy();
    expect(screen.getByText("1 transfer")).toBeTruthy();
    expect(screen.getByText("240 m walk")).toBeTruthy();
    expect(screen.getByText("≈ 20 ETB")).toBeTruthy();
  });

  it("pluralises transfers and drops absent walk and fare", () => {
    render(
      <JourneyCard journey={journey({ transfers: 2, walkMeters: 0, fareEtb: null })} active={false} onClick={vi.fn()} />,
    );
    expect(screen.getByText("2 transfers")).toBeTruthy();
    expect(screen.queryByText(/m walk/)).toBeNull();
    expect(screen.queryByText(/ETB/)).toBeNull();
  });

  it("selects on click", () => {
    const onClick = vi.fn();
    render(<JourneyCard journey={journey()} active={false} onClick={onClick} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalled();
  });
});
