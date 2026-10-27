// @vitest-environment jsdom
import { act, renderHook, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useRouteDetail } from "@/features/map/hooks/use-route-detail";

afterEach(() => vi.unstubAllGlobals());

function respondWith(byId: Record<string, Promise<unknown>>) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const body = await byId[url.split("/").pop() ?? ""];
      return { ok: true, json: async () => body } as Response;
    }),
  );
}

afterEach(cleanup);

describe("useRouteDetail", () => {
  it("is null with no selection and fetches nothing", () => {
    respondWith({});
    const { result } = renderHook(() => useRouteDetail(null));
    expect(result.current).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns the detail once it loads", async () => {
    respondWith({ r1: Promise.resolve({ id: "r1", shortName: "A1" }) });
    const { result } = renderHook(() => useRouteDetail("r1"));
    await waitFor(() => expect(result.current).toMatchObject({ id: "r1" }));
  });

  it("never shows a slow response for a route that is no longer selected", async () => {
    let releaseR1: (v: unknown) => void = () => {};
    respondWith({
      r1: new Promise((resolve) => (releaseR1 = resolve)),
      r2: Promise.resolve({ id: "r2" }),
    });
    const { result, rerender } = renderHook(({ id }) => useRouteDetail(id), {
      initialProps: { id: "r1" as string | null },
    });

    rerender({ id: "r2" });
    await waitFor(() => expect(result.current).toMatchObject({ id: "r2" }));
    await act(async () => releaseR1({ id: "r1" }));
    expect(result.current).toMatchObject({ id: "r2" });
  });

  it("drops the detail when the selection is cleared", async () => {
    respondWith({ r1: Promise.resolve({ id: "r1" }) });
    const { result, rerender } = renderHook(({ id }) => useRouteDetail(id), {
      initialProps: { id: "r1" as string | null },
    });
    await waitFor(() => expect(result.current).not.toBeNull());
    rerender({ id: null });
    expect(result.current).toBeNull();
  });
});
