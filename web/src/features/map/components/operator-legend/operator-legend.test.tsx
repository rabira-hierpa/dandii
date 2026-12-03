// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { OperatorLegend } from "@/features/map/components/operator-legend";
import { OPERATOR_META } from "@/lib/operators";
import { useMapStore } from "@/stores/map-store";

beforeEach(() => useMapStore.setState(useMapStore.getInitialState()));
afterEach(cleanup);

describe("OperatorLegend", () => {
  it("lists every operator", () => {
    render(<OperatorLegend />);
    for (const meta of Object.values(OPERATOR_META)) {
      expect(screen.getByText(meta.short)).toBeTruthy();
    }
  });

  it("strikes through operators whose layer is hidden, and only those", () => {
    useMapStore.getState().toggleOperator("SHEGER");
    render(<OperatorLegend />);
    expect(screen.getByText("Sheger").className).toContain("line-through");
    expect(screen.getByText("Anbessa").className).not.toContain("line-through");
  });
});
