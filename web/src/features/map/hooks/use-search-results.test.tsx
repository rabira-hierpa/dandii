// @vitest-environment jsdom
import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSearchResults } from "@/features/map/hooks/use-search-results";
import { useExploreStore } from "@/features/map/stores/explore-store";

const search = vi.hoisted(() => vi.fn());
vi.mock("@/lib/gtag", () => ({ ga: { search } }));

const payload = { routes: [{ id: "r1" }], stops: [{ id: "s1" }] };
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.useFakeTimers();
  search.mockReset();
  useExploreStore.setState(useExploreStore.getInitialState());
  fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => payload });
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function settle(ms = 250) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

afterEach(cleanup);

describe("useSearchResults", () => {
  it("does not search for text shorter than two characters", async () => {
    const { result } = renderHook(() => useSearchResults());
    act(() => useExploreStore.getState().setQuery("a"));
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current).toEqual({ routes: [], stops: [] });
  });

  it("waits out the debounce, then fetches and reports analytics once", async () => {
    const { result } = renderHook(() => useSearchResults());
    act(() => useExploreStore.getState().setQuery("bole"));
    await settle(200);
    expect(fetchMock).not.toHaveBeenCalled();
    await settle(60);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/search?q=bole");
    expect(result.current).toEqual(payload);
    expect(search).toHaveBeenCalledWith("bole");
  });

  it("sends the agency filter to narrow the server-side result cap", async () => {
    renderHook(() => useSearchResults());
    act(() => {
      useExploreStore.getState().toggleOperatorFilter("SHEGER");
      useExploreStore.getState().setQuery("bole");
    });
    await settle();
    expect(String(fetchMock.mock.calls[0][0])).toContain("operators=SHEGER");
  });

  it("skips the search while a direct detail holds a label in the box", async () => {
    renderHook(() => useSearchResults());
    act(() => {
      useExploreStore.getState().openRoute("r1", "direct");
      useExploreStore.getState().setQuery("Origin stop");
    });
    await settle();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("hides stale results as soon as the query becomes too short", async () => {
    const { result } = renderHook(() => useSearchResults());
    act(() => useExploreStore.getState().setQuery("bole"));
    await settle();
    expect(result.current.routes).toHaveLength(1);

    act(() => useExploreStore.getState().setQuery("b"));
    expect(result.current).toEqual({ routes: [], stops: [] });
  });
});
