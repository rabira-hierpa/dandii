// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { RouteSearchPanel } from "./route-search-panel";
import type { NetworkRoute } from "@/features/console/types/network";

const route = (id: string, closed: boolean): NetworkRoute => ({
  id,
  shortName: id,
  longName: `Line ${id}`,
  operatorCode: null,
  closure: closed
    ? {
        id: `c${id}`,
        reason: "MAINTENANCE",
        note: null,
        endsAt: "2026-01-01",
        kind: "WHOLE_ROUTE",
        fromStopId: null,
        toStopId: null,
      }
    : null,
});

const ROUTES = [route("A1", true), route("B2", false)];

function renderPanel(overrides: Partial<Parameters<typeof RouteSearchPanel>[0]> = {}) {
  const onSelect = vi.fn();
  render(
    <RouteSearchPanel
      routes={ROUTES}
      selectedRouteId={null}
      isOperatorVisible={() => true}
      onSelect={onSelect}
      {...overrides}
    />,
  );
  return onSelect;
}

afterEach(cleanup);

describe("RouteSearchPanel", () => {
  it("lists closed routes by default", () => {
    renderPanel();
    expect(screen.getByText("Currently closed")).toBeTruthy();
    expect(screen.getByTitle("Line A1")).toBeTruthy();
    expect(screen.queryByTitle("Line B2")).toBeNull();
  });

  it("says so when every route is open", () => {
    renderPanel({ routes: [route("B2", false)] });
    expect(screen.getByText("All routes are open.")).toBeTruthy();
  });

  it("searches open routes too and reports no match", () => {
    renderPanel();
    const input = screen.getByLabelText("Search routes");
    fireEvent.change(input, { target: { value: "b2" } });
    expect(screen.getByText("Search results")).toBeTruthy();
    expect(screen.getByTitle("Line B2")).toBeTruthy();
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByText("No routes match.")).toBeTruthy();
  });

  it("selects the clicked route", () => {
    const onSelect = renderPanel();
    fireEvent.click(screen.getByTitle("Line A1"));
    expect(onSelect).toHaveBeenCalledWith("A1");
  });
});
