// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LayersToggleButton } from "./layers-toggle-button";
import { useMapStore } from "@/stores/map-store";

beforeEach(() => useMapStore.setState({ layersOpen: false }));
afterEach(cleanup);

describe("LayersToggleButton", () => {
  it("reflects and flips the layers panel state", () => {
    render(<LayersToggleButton />);
    const button = screen.getByRole("button", { name: "Transit layers" });
    expect(button.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(button);
    expect(useMapStore.getState().layersOpen).toBe(true);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(button);
    expect(useMapStore.getState().layersOpen).toBe(false);
  });
});
