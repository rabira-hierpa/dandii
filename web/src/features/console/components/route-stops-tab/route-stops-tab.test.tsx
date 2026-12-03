// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import type { RouteEditorDetail, RouteStopRow } from "@/features/console/types/console";

const actions = { isPending: false, reorder: vi.fn(), rename: vi.fn(), remove: vi.fn(), create: vi.fn() };
const useStopActions = vi.fn((_ctx: unknown) => actions);
const useEscape = vi.fn();

vi.mock("@/features/console/hooks/use-stop-actions", () => ({
  useStopActions: (ctx: unknown) => useStopActions(ctx),
}));
vi.mock("@/features/console/hooks/use-escape-cancels-placing", () => ({
  useEscapeCancelsPlacing: () => useEscape(),
}));
vi.mock("@/features/console/components/new-stop-panel", () => ({
  NewStopPanel: () => <div>new stop panel</div>,
}));
vi.mock("@/features/console/components/stops-list", () => ({
  StopsList: (props: { stops: RouteStopRow[]; onFocusOnMap: (s: RouteStopRow) => void }) => (
    <button onClick={() => props.onFocusOnMap(props.stops[0])}>{`list of ${props.stops.length}`}</button>
  ),
}));

const { RouteStopsTab } = await import("./route-stops-tab");

const stop = (id: string) => ({ id, name: id, nameAm: null, lat: 9.1, lon: 38.2 }) as RouteStopRow;
const DETAIL = {
  id: "r1",
  directions: [
    { directionId: 0, headsign: "Out", stopCount: 2, shapePoints: 120 },
    { directionId: 1, headsign: "Back", stopCount: 1, shapePoints: 0 },
  ],
  stopsByDirection: { 0: [stop("a"), stop("b")], 1: [stop("c")] },
} as unknown as RouteEditorDetail;

beforeEach(() => {
  useRouteEditorStore.getState().resetForRoute();
  vi.clearAllMocks();
});
afterEach(cleanup);

describe("RouteStopsTab", () => {
  it("shows the stop count and shape points for the active direction", () => {
    render(<RouteStopsTab detail={DETAIL} onChanged={vi.fn()} />);
    expect(screen.getByText(/Stops \(2\)/)).toBeTruthy();
    expect(screen.getByText(/120 shape points/)).toBeTruthy();
    expect(screen.getByText("list of 2")).toBeTruthy();
  });

  it("hands the actions what they need, including where a new stop goes", () => {
    const onChanged = vi.fn();
    render(<RouteStopsTab detail={DETAIL} onChanged={onChanged} />);
    expect(useStopActions).toHaveBeenCalledWith({ routeId: "r1", directionId: 0, stopCount: 2, onChanged });
  });

  it("switches direction from the select", () => {
    render(<RouteStopsTab detail={DETAIL} onChanged={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Direction"), { target: { value: "1" } });
    expect(useRouteEditorStore.getState().directionId).toBe(1);
    expect(screen.getByText("list of 1")).toBeTruthy();
    expect(screen.queryByText(/shape points/)).toBeNull();
  });

  it("asks the map to fly to a stop clicked in the list", () => {
    render(<RouteStopsTab detail={DETAIL} onChanged={vi.fn()} />);
    fireEvent.click(screen.getByText("list of 2"));
    expect(useRouteEditorStore.getState().focusedStop).toMatchObject({ id: "a", lat: 9.1, lon: 38.2 });
  });

  it("arms the Escape-to-cancel hook and renders the new-stop panel", () => {
    render(<RouteStopsTab detail={DETAIL} onChanged={vi.fn()} />);
    expect(useEscape).toHaveBeenCalled();
    expect(screen.getByText("new stop panel")).toBeTruthy();
  });
});
