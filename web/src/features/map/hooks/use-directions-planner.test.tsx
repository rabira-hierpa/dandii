// @vitest-environment jsdom
import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDirectionsPlanner } from "@/features/map/hooks/use-directions-planner";
import { useDirectionsStore } from "@/features/map/stores/directions-store";
import { useMapStore } from "@/stores/map-store";

const ga = vi.hoisted(() => ({ directionsRequest: vi.fn() }));
vi.mock("@/lib/gtag", () => ({ ga }));
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

const from = { id: "f", name: "From", lat: 9, lon: 38.7 };
const to = { id: "t", name: "To", lat: 9.1, lon: 38.8 };

beforeEach(() => {
  vi.clearAllMocks();
  useDirectionsStore.setState(useDirectionsStore.getInitialState());
  useMapStore.setState(useMapStore.getInitialState());
});
afterEach(() => vi.unstubAllGlobals());

afterEach(cleanup);

describe("useDirectionsPlanner", () => {
  it("does nothing until both stops are chosen", async () => {
    vi.stubGlobal("fetch", vi.fn());
    const { result } = renderHook(() => useDirectionsPlanner());
    useDirectionsStore.setState({ from });
    await act(() => result.current.plan());
    expect(fetch).not.toHaveBeenCalled();
  });

  it("stores the ranked results, selects the top one and raises the sheet", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ direct: [{ routeId: "a", operator: null }], fallback: [] }),
      }),
    );
    useMapStore.getState().setSheetSnap("collapsed");
    useDirectionsStore.setState({ from, to });
    const { result } = renderHook(() => useDirectionsPlanner());

    await act(() => result.current.plan());

    const state = useDirectionsStore.getState();
    expect(String(vi.mocked(fetch).mock.calls[0][0])).toBe("/api/directions?from=f&to=t");
    expect(state.selectedRouteId).toBe("a");
    expect(state.endpoints).toEqual({ from, to });
    expect(useMapStore.getState().sheetSnap).toBe("half");
    expect(ga.directionsRequest).toHaveBeenCalledWith("f", "t");
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("reports 'unavailable' and shows no results when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }));
    useDirectionsStore.setState({ from, to });
    const { result } = renderHook(() => useDirectionsPlanner());

    await act(() => result.current.plan());

    expect(result.current.error).toBe("unavailable");
    expect(useDirectionsStore.getState().results).toBeNull();
    expect(result.current.loading).toBe(false);
  });
});
