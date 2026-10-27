// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRouteEditorLoader } from "@/features/console/hooks/use-route-editor-loader";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import type { RouteEditorDetail } from "@/features/console/types/console";

const DETAIL = { id: "r1" } as unknown as RouteEditorDetail;

function stubFetch(impl: (url: string) => Promise<Response>) {
  const fetchMock = vi.fn((url: string) => impl(url));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const json = (body: RouteEditorDetail, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status }));

describe("useRouteEditorLoader", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    useRouteEditorStore.getState().resetForRoute();
  });
  afterEach(cleanup);

  it("loads the selected route into the editor store", async () => {
    const fetchMock = stubFetch(() => json(DETAIL));
    renderHook(() => useRouteEditorLoader("r1"));
    await waitFor(() => expect(useRouteEditorStore.getState().detail).toEqual(DETAIL));
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/console/routes/r1");
    expect(useRouteEditorStore.getState().detailLoading).toBe(false);
  });

  it("clears the editor when nothing is selected", () => {
    useRouteEditorStore.getState().setDetail(DETAIL);
    stubFetch(() => json(DETAIL));
    renderHook(() => useRouteEditorLoader(null));
    expect(useRouteEditorStore.getState().detail).toBeNull();
  });

  it("stores null for a non-ok response", async () => {
    stubFetch(() => json(DETAIL, 500));
    renderHook(() => useRouteEditorLoader("r1"));
    await waitFor(() => expect(useRouteEditorStore.getState().detailLoading).toBe(false));
    expect(useRouteEditorStore.getState().detail).toBeNull();
  });

  it("reload re-reads the same route", async () => {
    const fetchMock = stubFetch(() => json(DETAIL));
    const { result } = renderHook(() => useRouteEditorLoader("r1"));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    act(() => result.current.reload());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("ignores a response that lands after the route changed", async () => {
    let resolveFirst: (r: Response) => void = () => undefined;
    const first = new Promise<Response>((resolve) => {
      resolveFirst = resolve;
    });
    stubFetch((url) => (url.endsWith("/r1") ? first : json({ id: "r2" } as unknown as RouteEditorDetail)));
    const { rerender } = renderHook(({ id }) => useRouteEditorLoader(id), {
      initialProps: { id: "r1" },
    });
    rerender({ id: "r2" });
    await waitFor(() => expect(useRouteEditorStore.getState().detail).toEqual({ id: "r2" }));
    await act(async () => {
      resolveFirst(new Response(JSON.stringify(DETAIL)));
      await first;
    });
    expect(useRouteEditorStore.getState().detail).toEqual({ id: "r2" });
  });
});
