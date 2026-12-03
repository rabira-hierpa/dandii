// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useSelectedStops } from "@/features/console/hooks/use-selected-stops";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import type { RouteEditorDetail } from "@/features/console/types/console";

const row = (id: string) => ({ id, name: `Stop ${id}`, lat: 9, lon: 38, extra: true });
const DETAIL = {
  stopsByDirection: { 0: [row("a"), row("b")], 1: [row("c")] },
} as unknown as RouteEditorDetail;

describe("useSelectedStops", () => {
  beforeEach(() => useRouteEditorStore.getState().resetForRoute());
  afterEach(cleanup);

  it("is empty with no route loaded", () => {
    const { result } = renderHook(() => useSelectedStops());
    expect(result.current).toEqual([]);
  });

  it("maps the stops of the direction the Stops tab shows", () => {
    useRouteEditorStore.getState().setDetail(DETAIL);
    const { result } = renderHook(() => useSelectedStops());
    expect(result.current.map((s) => s.id)).toEqual(["a", "b"]);
    expect(result.current[0]).toEqual({ id: "a", name: "Stop a", lat: 9, lon: 38 });
    act(() => useRouteEditorStore.getState().setDirectionId(1));
    expect(result.current.map((s) => s.id)).toEqual(["c"]);
  });

  it("is empty for a direction without stops", () => {
    useRouteEditorStore.getState().setDetail(DETAIL);
    useRouteEditorStore.getState().setDirectionId(5);
    const { result } = renderHook(() => useSelectedStops());
    expect(result.current).toEqual([]);
  });
});
