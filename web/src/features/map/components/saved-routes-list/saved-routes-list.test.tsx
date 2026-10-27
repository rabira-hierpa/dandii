// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SavedRoutesList } from "@/features/map/components/saved-routes-list";
import type { SavedRouteItem } from "@/lib/account";

afterEach(cleanup);

const route = { routeId: "r1", shortName: "AB01", longName: "Tafo ↔ Piassa", operatorCode: "ANBESSA" } as SavedRouteItem;

describe("SavedRoutesList", () => {
  it("explains how to save a route when there are none", () => {
    render(<SavedRoutesList routes={[]} onSelectRoute={vi.fn()} />);
    expect(screen.getByText(/No saved routes yet/)).toBeTruthy();
  });

  it("lists saved routes and opens one on click", () => {
    const onSelectRoute = vi.fn();
    render(<SavedRoutesList routes={[route]} onSelectRoute={onSelectRoute} />);
    expect(screen.queryByText(/No saved routes yet/)).toBeNull();
    fireEvent.click(screen.getByText("Tafo ↔ Piassa"));
    expect(onSelectRoute).toHaveBeenCalledWith("r1");
  });
});
