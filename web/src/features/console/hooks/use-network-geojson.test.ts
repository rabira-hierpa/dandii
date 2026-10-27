// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useNetworkGeojson } from "@/features/console/hooks/use-network-geojson";

const COLLECTION: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

function stubFetch(impl: () => Promise<Response>) {
  const fetchMock = vi.fn(impl);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const ok = () => Promise.resolve(new Response(JSON.stringify(COLLECTION)));

describe("useNetworkGeojson", () => {
  beforeEach(() => vi.unstubAllGlobals());
  afterEach(cleanup);

  it("starts empty then holds the fetched collection", async () => {
    stubFetch(ok);
    const { result } = renderHook(() => useNetworkGeojson());
    expect(result.current.geojson).toBeNull();
    await waitFor(() => expect(result.current.geojson).toEqual(COLLECTION));
  });

  it("reload fetches again", async () => {
    const fetchMock = stubFetch(ok);
    const { result } = renderHook(() => useNetworkGeojson());
    await waitFor(() => expect(result.current.geojson).not.toBeNull());
    act(() => result.current.reload());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("stays empty when the request fails", async () => {
    const fetchMock = stubFetch(() => Promise.reject(new Error("offline")));
    const { result } = renderHook(() => useNetworkGeojson());
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(result.current.geojson).toBeNull();
  });
});
