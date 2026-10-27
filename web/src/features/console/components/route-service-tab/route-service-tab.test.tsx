// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { NetworkRoute } from "@/features/console/types/network";

const useRouteStopOptions = vi.fn(() => ({ stops: [], loading: false }));

vi.mock("@/features/console/hooks/use-route-stop-options", () => ({
  useRouteStopOptions: (...args: unknown[]) => (useRouteStopOptions as (...a: unknown[]) => unknown)(...args),
}));
vi.mock("@/features/console/hooks/use-closure-form", () => ({ useClosureForm: () => ({}) }));
vi.mock("@/features/console/hooks/use-closure-actions", () => ({
  useClosureActions: () => ({ isPending: false, close: vi.fn(), reopen: vi.fn() }),
}));
vi.mock("@/features/console/components/close-route-form", () => ({
  CloseRouteForm: () => <div>close form</div>,
}));
vi.mock("@/features/console/components/closed-route-notice", () => ({
  ClosedRouteNotice: () => <div>closed notice</div>,
}));

const { RouteServiceTab } = await import("./route-service-tab");

const OPEN: Pick<NetworkRoute, "id" | "shortName" | "closure"> = { id: "r1", shortName: "A24", closure: null };
const CLOSED: typeof OPEN = {
  ...OPEN,
  closure: {
    id: "c1",
    reason: "MAINTENANCE",
    note: null,
    endsAt: "2026-03-02T10:00:00Z",
    kind: "WHOLE_ROUTE",
    fromStopId: null,
    toStopId: null,
  },
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("RouteServiceTab", () => {
  it("offers the close form for an open route and loads its stops", () => {
    render(<RouteServiceTab route={OPEN} isMaintainer onChanged={vi.fn()} />);
    expect(screen.getByText("close form")).toBeTruthy();
    expect(useRouteStopOptions).toHaveBeenCalledWith("r1", true);
  });

  it("shows the closure notice, and skips the stop fetch, for a closed route", () => {
    render(<RouteServiceTab route={CLOSED} isMaintainer onChanged={vi.fn()} />);
    expect(screen.getByText("closed notice")).toBeTruthy();
    expect(useRouteStopOptions).toHaveBeenCalledWith("r1", false);
  });
});
