// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { DragEndEvent } from "@dnd-kit/core";
import { useStopList } from "@/features/console/hooks/use-stop-list";
import type { RouteEditorDetail, RouteStopRow } from "@/features/console/types/console";

const stop = (id: string) => ({ id, name: id, nameAm: null, lat: 9, lon: 38 }) as RouteStopRow;
const DETAIL = {
  stopsByDirection: { 0: [stop("a"), stop("b"), stop("c")], 1: [stop("x")] },
} as unknown as RouteEditorDetail;

const drag = (active: string, over: string | null) =>
  ({ active: { id: active }, over: over ? { id: over } : null }) as unknown as DragEndEvent;

afterEach(cleanup);

describe("useStopList", () => {
  it("lists the stops of the chosen direction", () => {
    const { result } = renderHook(() => useStopList(DETAIL, 1, { reorder: vi.fn() }));
    expect(result.current.stops.map((s) => s.id)).toEqual(["x"]);
  });

  it("is empty for a direction the route lacks", () => {
    const { result } = renderHook(() => useStopList(DETAIL, 9, { reorder: vi.fn() }));
    expect(result.current.stops).toEqual([]);
  });

  it("shows the dragged order at once and sends it to the server", () => {
    const reorder = vi.fn();
    const { result } = renderHook(() => useStopList(DETAIL, 0, { reorder }));
    act(() => result.current.onDragEnd(drag("a", "c")));
    expect(result.current.stops.map((s) => s.id)).toEqual(["b", "c", "a"]);
    expect(reorder).toHaveBeenCalledWith(["b", "c", "a"], expect.any(Function));
  });

  it("snaps back to the server order when the save settles", () => {
    const reorder = vi.fn();
    const { result } = renderHook(() => useStopList(DETAIL, 0, { reorder }));
    act(() => result.current.onDragEnd(drag("a", "c")));
    const settle = reorder.mock.calls[0]?.[1] as () => void;
    act(() => settle());
    expect(result.current.stops.map((s) => s.id)).toEqual(["a", "b", "c"]);
  });

  it("ignores drops that move nothing", () => {
    const reorder = vi.fn();
    const { result } = renderHook(() => useStopList(DETAIL, 0, { reorder }));
    act(() => result.current.onDragEnd(drag("a", "a")));
    act(() => result.current.onDragEnd(drag("a", null)));
    expect(reorder).not.toHaveBeenCalled();
  });
});
