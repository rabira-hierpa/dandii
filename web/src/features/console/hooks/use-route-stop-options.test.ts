// @vitest-environment jsdom
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRouteStopOptions } from "@/features/console/hooks/use-route-stop-options";

function stubFetch(impl: (url: string) => Promise<Response>) {
  const fetchMock = vi.fn((url: string) => impl(url));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const STOPS = [{ id: "a", name: "A" }, { id: "b", name: "B" }];

describe("useRouteStopOptions", () => {
  beforeEach(() => vi.unstubAllGlobals());
  afterEach(cleanup);

  it("loads the route's stops", async () => {
    const fetchMock = stubFetch(() => Promise.resolve(new Response(JSON.stringify({ stops: STOPS }))));
    const { result } = renderHook(() => useRouteStopOptions("r1", true));
    await waitFor(() => expect(result.current.stops).toEqual(STOPS));
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/routes/r1");
    expect(result.current.loading).toBe(false);
  });

  it("does not fetch while disabled", () => {
    const fetchMock = stubFetch(() => Promise.resolve(new Response("{}")));
    const { result } = renderHook(() => useRouteStopOptions("r1", false));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current).toEqual({ stops: [], loading: false });
  });

  it("falls back to no stops on a failed response", async () => {
    stubFetch(() => Promise.resolve(new Response("nope", { status: 500 })));
    const { result } = renderHook(() => useRouteStopOptions("r1", true));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.stops).toEqual([]);
  });

  it("falls back to no stops when the request throws", async () => {
    stubFetch(() => Promise.reject(new Error("offline")));
    const { result } = renderHook(() => useRouteStopOptions("r1", true));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.stops).toEqual([]);
  });
});
