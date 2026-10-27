// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { HoverRouteBadge } from "./hover-route-badge";
import type { NetworkRoute } from "@/features/console/types/network";

const ROUTE: NetworkRoute = {
  id: "r1",
  shortName: "A24",
  longName: "Mexico ↔ Megenagna",
  operatorCode: null,
  closure: null,
};

afterEach(cleanup);

describe("HoverRouteBadge", () => {
  it("shows the route name but no status for an open route", () => {
    render(<HoverRouteBadge route={ROUTE} />);
    expect(screen.getByText("Mexico ↔ Megenagna")).toBeTruthy();
    expect(screen.queryByText("Open")).toBeNull();
  });

  it("shows the status when the route is closed", () => {
    render(
      <HoverRouteBadge
        route={{
          ...ROUTE,
          closure: {
            id: "c",
            reason: "MAINTENANCE",
            note: null,
            endsAt: "2026-01-01",
            kind: "WHOLE_ROUTE",
            fromStopId: null,
            toStopId: null,
          },
        }}
      />,
    );
    expect(screen.getByText("Closed")).toBeTruthy();
  });
});
