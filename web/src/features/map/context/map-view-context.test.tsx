// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { MapViewProvider, useMapView } from "@/features/map/context/map-view-context";
import { mapViewValue } from "@/features/map/test/render-with-map-view";

afterEach(cleanup);

describe("useMapView", () => {
  it("returns the provided value to descendants", () => {
    const value = mapViewValue({ signedIn: true });
    const { result } = renderHook(() => useMapView(), {
      wrapper: ({ children }) => <MapViewProvider value={value}>{children}</MapViewProvider>,
    });
    expect(result.current).toBe(value);
  });

  it("fails loudly outside a provider instead of returning undefined fields", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => renderHook(() => useMapView())).toThrow(/MapViewProvider/);
    error.mockRestore();
  });

  it("renders its children", () => {
    render(<MapViewProvider value={mapViewValue()}>hello</MapViewProvider>);
    expect(screen.getByText("hello")).toBeTruthy();
  });
});
