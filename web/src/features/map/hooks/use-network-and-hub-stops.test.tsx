// @vitest-environment jsdom
import { renderHook, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useHubStops } from "@/features/map/hooks/use-hub-stops";
import { useNetworkGeojson } from "@/features/map/hooks/use-network-geojson";

afterEach(() => vi.unstubAllGlobals());

const stubFetch = (ok: boolean, body: unknown) =>
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok, json: async () => body }));

afterEach(cleanup);

describe("useNetworkGeojson", () => {
  it("is null until the network arrives, then the collection", async () => {
    const collection = { type: "FeatureCollection", features: [] };
    stubFetch(true, collection);
    const { result } = renderHook(() => useNetworkGeojson());
    expect(result.current).toBeNull();
    await waitFor(() => expect(result.current).toEqual(collection));
  });

  it("stays null when the request fails", async () => {
    stubFetch(false, {});
    const { result } = renderHook(() => useNetworkGeojson());
    await Promise.resolve();
    expect(result.current).toBeNull();
  });
});

describe("useHubStops", () => {
  it("maps the hub-stop features to stop records", async () => {
    stubFetch(true, {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: { type: "Point", coordinates: [38.76, 9.01] },
          properties: { stopId: "s1", name: "Piassa" },
        },
      ],
    });
    const { result } = renderHook(() => useHubStops());
    await waitFor(() => expect(result.current).toHaveLength(1));
    expect(result.current[0]).toMatchObject({ id: "s1", lat: 9.01, lon: 38.76 });
  });
});
