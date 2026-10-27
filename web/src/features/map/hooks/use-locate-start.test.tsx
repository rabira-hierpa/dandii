// @vitest-environment jsdom
import { renderHook, waitFor, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useLocateStart } from "@/features/map/hooks/use-locate-start";
import { useDirectionsStore } from "@/features/map/stores/directions-store";

vi.mock("next-intl", () => ({
  useTranslations: () => () => "My location",
  useLocale: () => "am",
}));

const stops = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [38.76, 9.01] },
      properties: { stopId: "near", name: "Piassa", nameAm: "ፒያሳ" },
    },
    {
      type: "Feature",
      geometry: { type: "Point", coordinates: [39.5, 10] },
      properties: { stopId: "far", name: "Far", nameAm: null },
    },
  ],
};

beforeEach(() => useDirectionsStore.setState(useDirectionsStore.getInitialState()));
afterEach(() => vi.unstubAllGlobals());

function stubGeolocation(coords: { latitude: number; longitude: number } | null) {
  Object.defineProperty(navigator, "geolocation", {
    configurable: true,
    value: coords
      ? { getCurrentPosition: (cb: (p: { coords: typeof coords }) => void) => cb({ coords }) }
      : undefined,
  });
}

afterEach(cleanup);

describe("useLocateStart", () => {
  it("sets the start to the nearest stop, labelled in the reader's language", async () => {
    stubGeolocation({ latitude: 9.0101, longitude: 38.7601 });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => stops }));
    const { result } = renderHook(() => useLocateStart());

    result.current();

    await waitFor(() => expect(useDirectionsStore.getState().from).not.toBeNull());
    const from = useDirectionsStore.getState().from;
    expect(from).toMatchObject({ id: "near", name: "My location · ፒያሳ", isCurrentLocation: true });
    // The Amharic name must not leak onto the endpoint, or the input would show
    // the bare stop name instead of the "My location" label.
    expect(from).not.toHaveProperty("nameAm");
  });

  it("does nothing when the browser has no geolocation", () => {
    stubGeolocation(null);
    vi.stubGlobal("fetch", vi.fn());
    renderHook(() => useLocateStart()).result.current();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("leaves the start alone when the stop list cannot be loaded", async () => {
    stubGeolocation({ latitude: 9, longitude: 38.7 });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }));
    renderHook(() => useLocateStart()).result.current();
    await Promise.resolve();
    await Promise.resolve();
    expect(useDirectionsStore.getState().from).toBeNull();
  });
});
