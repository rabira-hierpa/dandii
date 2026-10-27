import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { vi } from "vitest";
import {
  MapViewProvider,
  type MapViewValue,
} from "@/features/map/context/map-view-context";

/** A MapViewValue with every callback stubbed; override only what a test cares about. */
export function mapViewValue(over: Partial<MapViewValue> = {}): MapViewValue {
  return {
    user: null,
    account: null,
    signedIn: false,
    detail: null,
    searchResults: { routes: [], stops: [] },
    isSaved: () => false,
    toggleSave: vi.fn(),
    actions: {
      selectRoute: vi.fn(),
      selectStop: vi.fn(),
      locate: vi.fn(),
      openDirectionsTo: vi.fn(),
      changeTab: vi.fn(),
    },
    ...over,
  };
}

export function renderWithMapView(ui: ReactElement, over: Partial<MapViewValue> = {}) {
  const value = mapViewValue(over);
  return { value, ...render(<MapViewProvider value={value}>{ui}</MapViewProvider>) };
}
