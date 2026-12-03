// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { DirectionLabels } from "./direction-labels";
import type { RouteDirection } from "@/features/console/types/console";

const dir = (directionId: number, headsign: string | null) => ({ directionId, headsign }) as RouteDirection;

afterEach(cleanup);

describe("DirectionLabels", () => {
  it("renders nothing without directions", () => {
    const { container } = render(<DirectionLabels directions={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("shows each headsign, or a dash when there is none", () => {
    render(<DirectionLabels directions={[dir(0, "Megenagna"), dir(1, null)]} />);
    expect(screen.getByText("Direction 0")).toBeTruthy();
    expect(screen.getByText("Megenagna")).toBeTruthy();
    expect(screen.getByText("—")).toBeTruthy();
  });
});
