// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DirectionSelect } from "./direction-select";
import type { RouteDirection } from "@/features/console/types/console";

const dir = (directionId: number, headsign: string | null, stopCount: number) =>
  ({ directionId, headsign, stopCount }) as RouteDirection;

afterEach(cleanup);

describe("DirectionSelect", () => {
  it("renders nothing for a single direction", () => {
    const { container } = render(
      <DirectionSelect directions={[dir(0, "A", 3)]} directionId={0} onChange={vi.fn()} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("labels options with the headsign (or a fallback) and the stop count", () => {
    render(
      <DirectionSelect directions={[dir(0, "Megenagna", 9), dir(1, null, 7)]} directionId={0} onChange={vi.fn()} />,
    );
    expect(screen.getByRole("option", { name: "Megenagna — 9 stops" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "Direction 1 — 7 stops" })).toBeTruthy();
  });

  it("reports the chosen direction as a number", () => {
    const onChange = vi.fn();
    render(
      <DirectionSelect directions={[dir(0, "A", 1), dir(1, "B", 2)]} directionId={0} onChange={onChange} />,
    );
    fireEvent.change(screen.getByLabelText("Direction"), { target: { value: "1" } });
    expect(onChange).toHaveBeenCalledWith(1);
  });
});
