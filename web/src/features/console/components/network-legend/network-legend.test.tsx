// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NetworkLegend } from "./network-legend";
import type { NetworkRoute } from "@/features/console/types/network";
import { OPERATOR_META } from "@/lib/operators";

vi.mock("@/lib/gtag", () => ({ ga: { toggleLayer: vi.fn() } }));

const FIRST = Object.values(OPERATOR_META)[0];

function route(id: string, kind: "WHOLE_ROUTE" | "SEVERED" | null): NetworkRoute {
  return {
    id,
    shortName: id,
    longName: id,
    operatorCode: null,
    closure: kind && {
      id: `c${id}`,
      reason: "MAINTENANCE",
      note: null,
      endsAt: "2026-01-01",
      kind,
      fromStopId: null,
      toStopId: null,
    },
  };
}

afterEach(cleanup);

describe("NetworkLegend", () => {
  it("summarises open, closed and partial routes", () => {
    render(
      <NetworkLegend
        routes={[route("a", null), route("b", null), route("c", "WHOLE_ROUTE"), route("d", "SEVERED")]}
        hiddenOperators={[]}
        onToggleOperator={vi.fn()}
      />,
    );
    expect(screen.getByText("2 open · 1 closed · 1 partial")).toBeTruthy();
  });

  it("marks hidden agencies unpressed and toggles on click", () => {
    const onToggle = vi.fn();
    render(
      <NetworkLegend routes={[]} hiddenOperators={[FIRST.code]} onToggleOperator={onToggle} />,
    );
    const button = screen.getByRole("button", { name: FIRST.short });
    expect(button.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledWith(FIRST.code);
  });
});
