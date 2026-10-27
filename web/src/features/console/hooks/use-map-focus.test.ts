// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MapRef } from "react-map-gl/maplibre";
import { useMapFocus } from "@/features/console/hooks/use-map-focus";
import { useRouteEditorStore } from "@/features/console/stores/route-editor-store";
import { useStopPlacementStore } from "@/features/console/stores/stop-placement-store";

function setup() {
  const flyTo = vi.fn();
  const scrollIntoView = vi.fn();
  const mapRef = { current: { getMap: () => ({ flyTo }) } as unknown as MapRef };
  const shellRef = { current: { scrollIntoView } as unknown as HTMLElement };
  renderHook(() => useMapFocus(mapRef, shellRef));
  return { flyTo, scrollIntoView };
}

describe("useMapFocus", () => {
  beforeEach(() => {
    useRouteEditorStore.getState().resetForRoute();
    useStopPlacementStore.setState({ placing: false });
  });
  afterEach(cleanup);

  it("flies to a stop focused from the Stops tab, again on a repeat click", () => {
    const { flyTo } = setup();
    expect(flyTo).not.toHaveBeenCalled();
    const stop = { id: "s1", lat: 9.01, lon: 38.75 };
    act(() => useRouteEditorStore.getState().focusStop(stop));
    expect(flyTo).toHaveBeenCalledWith({ center: [38.75, 9.01], zoom: 16, duration: 700 });
    act(() => useRouteEditorStore.getState().focusStop(stop));
    expect(flyTo).toHaveBeenCalledTimes(2);
  });

  it("scrolls the map into view when stop placement starts", () => {
    const { scrollIntoView } = setup();
    expect(scrollIntoView).not.toHaveBeenCalled();
    act(() => useStopPlacementStore.setState({ placing: true }));
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "center" });
  });
});
