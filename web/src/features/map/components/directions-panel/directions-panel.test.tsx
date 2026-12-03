// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DirectionsPanel } from "@/features/map/components/directions-panel";

const planner = vi.hoisted(() => ({ value: { loading: false, error: null as string | null, plan: vi.fn() } }));
vi.mock("@/features/map/hooks/use-directions-planner", () => ({ useDirectionsPlanner: () => planner.value }));
vi.mock("@/features/map/components/directions-endpoints", () => ({ DirectionsEndpoints: () => <div>endpoints</div> }));
vi.mock("@/features/map/components/directions-agency-filter", () => ({ DirectionsAgencyFilter: () => <div>filter</div> }));
vi.mock("@/features/map/components/directions-results", () => ({
  DirectionsResults: (p: { loading: boolean }) => <div>results:{String(p.loading)}</div>,
}));
vi.mock("@/features/map/components/directions-actions", () => ({
  DirectionsActions: (p: { loading: boolean; onPlan: () => void }) => (
    <button onClick={p.onPlan}>plan:{String(p.loading)}</button>
  ),
}));

beforeEach(() => {
  planner.value = { loading: false, error: null, plan: vi.fn() };
});
afterEach(cleanup);

describe("DirectionsPanel", () => {
  it("composes the pickers, actions, filter and results", () => {
    render(<DirectionsPanel />);
    for (const text of ["endpoints", "plan:false", "filter", "results:false"]) {
      expect(screen.getByText(text)).toBeTruthy();
    }
  });

  it("plans through the planner hook", () => {
    render(<DirectionsPanel />);
    fireEvent.click(screen.getByText("plan:false"));
    expect(planner.value.plan).toHaveBeenCalled();
  });

  it("passes the loading flag down so results don't claim 'no route' mid-request", () => {
    planner.value = { ...planner.value, loading: true };
    render(<DirectionsPanel />);
    expect(screen.getByText("results:true")).toBeTruthy();
  });

  it("shows a planner error", () => {
    planner.value = { ...planner.value, error: "unavailable" };
    render(<DirectionsPanel />);
    expect(screen.getByText("unavailable")).toBeTruthy();
  });
});
