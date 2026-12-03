// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useEscapeCancelsPlacing } from "@/features/console/hooks/use-escape-cancels-placing";
import { useStopPlacementStore } from "@/features/console/stores/stop-placement-store";

const press = (key: string) =>
  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key }));
  });

describe("useEscapeCancelsPlacing", () => {
  beforeEach(() => useStopPlacementStore.getState().reset());
  afterEach(cleanup);

  it("ends placement on Escape", () => {
    renderHook(() => useEscapeCancelsPlacing());
    act(() => useStopPlacementStore.getState().startPlacing());
    press("a");
    expect(useStopPlacementStore.getState().placing).toBe(true);
    press("Escape");
    expect(useStopPlacementStore.getState().placing).toBe(false);
  });

  it("stops listening once placement ends or the tab unmounts", () => {
    const { unmount } = renderHook(() => useEscapeCancelsPlacing());
    act(() => useStopPlacementStore.getState().startPlacing());
    unmount();
    press("Escape");
    expect(useStopPlacementStore.getState().placing).toBe(true);
  });
});
