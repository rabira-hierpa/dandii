// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { RouteClosure } from "@/features/console/types/network";

vi.mock("@/features/console/components/closure-summary", () => ({
  ClosureSummary: () => <div>closure summary</div>,
}));

const { ClosedRouteNotice } = await import("./closed-route-notice");

const closure = (overrides: Partial<RouteClosure> = {}): RouteClosure => ({
  id: "c1",
  reason: "MAINTENANCE",
  note: null,
  endsAt: "2026-03-02T10:00:00Z",
  kind: "WHOLE_ROUTE",
  fromStopId: null,
  toStopId: null,
  ...overrides,
});

afterEach(cleanup);

describe("ClosedRouteNotice", () => {
  it("distinguishes a whole closure from a partial one", () => {
    const { rerender } = render(
      <ClosedRouteNotice routeId="r1" closure={closure()} isPending={false} onReopen={vi.fn()} />,
    );
    expect(screen.getByText("Closed")).toBeTruthy();
    rerender(
      <ClosedRouteNotice routeId="r1" closure={closure({ kind: "SEVERED" })} isPending={false} onReopen={vi.fn()} />,
    );
    expect(screen.getByText("Partially closed")).toBeTruthy();
  });

  it("appends the note to the reason when there is one", () => {
    render(
      <ClosedRouteNotice routeId="r1" closure={closure({ note: "Adwa Day" })} isPending={false} onReopen={vi.fn()} />,
    );
    expect(screen.getByText(/— Adwa Day/)).toBeTruthy();
  });

  it("reopens on click and disables the button while pending", () => {
    const onReopen = vi.fn();
    const { rerender } = render(
      <ClosedRouteNotice routeId="r1" closure={closure()} isPending={false} onReopen={onReopen} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Reopen route" }));
    expect(onReopen).toHaveBeenCalledTimes(1);
    rerender(
      <ClosedRouteNotice routeId="r1" closure={closure()} isPending onReopen={onReopen} />,
    );
    const pending = screen.getByRole("button", { name: "Reopening…" }) as HTMLButtonElement;
    expect(pending.disabled).toBe(true);
  });
});
