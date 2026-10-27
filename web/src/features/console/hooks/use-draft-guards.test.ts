// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useDraftGuards } from "@/features/console/hooks/use-draft-guards";
import { useShapeDrawStore } from "@/features/console/stores/shape-draw-store";

function fireBeforeUnload(): BeforeUnloadEvent {
  const event = new Event("beforeunload", { cancelable: true }) as BeforeUnloadEvent;
  window.dispatchEvent(event);
  return event;
}

describe("useDraftGuards", () => {
  beforeEach(() => useShapeDrawStore.getState().reset());
  afterEach(cleanup);

  it("drops the draft when the selected route changes", () => {
    useShapeDrawStore.getState().addWaypoint({ lat: 9, lon: 38 });
    const { rerender } = renderHook(({ id }) => useDraftGuards(id, true), {
      initialProps: { id: "r1" as string | null },
    });
    // The mount-time reset already ran; place a point on r1, then switch.
    act(() => {
      useShapeDrawStore.getState().addWaypoint({ lat: 9, lon: 38 });
    });
    expect(useShapeDrawStore.getState().waypoints).toHaveLength(1);
    rerender({ id: "r2" });
    expect(useShapeDrawStore.getState().waypoints).toHaveLength(0);
  });

  it("asks before unload only while drawing with points placed", () => {
    const { rerender } = renderHook(({ drawing }) => useDraftGuards("r1", drawing), {
      initialProps: { drawing: true },
    });
    expect(fireBeforeUnload().defaultPrevented).toBe(false);

    act(() => {
      useShapeDrawStore.getState().addWaypoint({ lat: 9, lon: 38 });
    });
    expect(fireBeforeUnload().defaultPrevented).toBe(true);

    rerender({ drawing: false });
    expect(fireBeforeUnload().defaultPrevented).toBe(false);
  });

  it("removes the listener on unmount", () => {
    const { unmount } = renderHook(() => useDraftGuards("r1", true));
    act(() => {
      useShapeDrawStore.getState().addWaypoint({ lat: 9, lon: 38 });
    });
    unmount();
    expect(fireBeforeUnload().defaultPrevented).toBe(false);
  });
});
