// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { RouteStatusBadge } from "./route-status-badge";
import type { NetworkRoute } from "@/features/console/types/network";

const closure = (kind: "WHOLE_ROUTE" | "SEVERED"): NetworkRoute["closure"] => ({
  id: "c",
  reason: "MAINTENANCE",
  note: null,
  endsAt: "2026-01-01",
  kind,
  fromStopId: null,
  toStopId: null,
});

afterEach(cleanup);

describe("RouteStatusBadge", () => {
  it("says Open, Closed or Partially closed", () => {
    const { rerender } = render(<RouteStatusBadge closure={null} />);
    expect(screen.getByText("Open")).toBeTruthy();
    rerender(<RouteStatusBadge closure={closure("WHOLE_ROUTE")} />);
    expect(screen.getByText("Closed")).toBeTruthy();
    rerender(<RouteStatusBadge closure={closure("SEVERED")} />);
    expect(screen.getByText("Partially closed")).toBeTruthy();
  });
});
