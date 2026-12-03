// @vitest-environment jsdom
import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDeepLink } from "@/features/map/hooks/use-deep-link";
import { useDirectOpenLabel } from "@/features/map/hooks/use-direct-open-label";
import { useHasDirections } from "@/features/map/hooks/use-has-directions";
import { usePanelLayout } from "@/features/map/hooks/use-panel-layout";
import { useDirectionsStore } from "@/features/map/stores/directions-store";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useMapStore } from "@/stores/map-store";
import type { RouteDetail } from "@/types/map";

const intl = vi.hoisted(() => ({ locale: "en" }));
vi.mock("next-intl", () => ({ useLocale: () => intl.locale }));

beforeEach(() => {
  intl.locale = "en";
  useExploreStore.setState(useExploreStore.getInitialState());
  useMapStore.setState(useMapStore.getInitialState());
  useDirectionsStore.setState(useDirectionsStore.getInitialState());
});
afterEach(() => window.history.replaceState(null, "", "/"));

afterEach(cleanup);

describe("useDeepLink", () => {
  it("opens the route named by ?route= as a direct open", () => {
    window.history.replaceState(null, "", "/?route=r42");
    renderHook(() => useDeepLink());
    expect(useMapStore.getState().selectedRouteId).toBe("r42");
    expect(useExploreStore.getState().detailSource).toBe("direct");
  });

  it("does nothing without the parameter", () => {
    renderHook(() => useDeepLink());
    expect(useMapStore.getState().selectedRouteId).toBeNull();
  });
});

describe("useHasDirections", () => {
  it("needs both a planned result and the Directions tab", () => {
    const { result } = renderHook(() => useHasDirections());
    expect(result.current).toBe(false);

    act(() => useDirectionsStore.setState({ results: [] }));
    expect(result.current).toBe(false);

    act(() => useExploreStore.getState().setTab("directions"));
    expect(result.current).toBe(true);
  });
});

describe("usePanelLayout", () => {
  it("follows the collapse flag and how the detail was opened", () => {
    const { result } = renderHook(() => usePanelLayout());
    expect(result.current).toBe("one");
    act(() => useExploreStore.getState().openRoute("r1", "search"));
    expect(result.current).toBe("two");
    act(() => useExploreStore.getState().setCollapsed(true));
    expect(result.current).toBe("collapsed");
  });
});

describe("useDirectOpenLabel", () => {
  const detail = (stops: { name: string; nameAm?: string }[]) =>
    ({ id: "r1", stops }) as unknown as RouteDetail;

  it("labels the box with the origin stop after a direct open", () => {
    useExploreStore.getState().openRoute("r1", "direct");
    renderHook(() => useDirectOpenLabel(detail([{ name: "Origin" }])));
    expect(useExploreStore.getState().query).toBe("Origin");
  });

  it("uses the Amharic name for an Amharic reader", () => {
    intl.locale = "am";
    useExploreStore.getState().openRoute("r1", "direct");
    renderHook(() => useDirectOpenLabel(detail([{ name: "Origin", nameAm: "መነሻ" }])));
    expect(useExploreStore.getState().query).toBe("መነሻ");
  });

  it("leaves the user's search alone when the detail came from search", () => {
    useExploreStore.setState({ query: "bole" });
    useExploreStore.getState().openRoute("r1", "search");
    renderHook(() => useDirectOpenLabel(detail([{ name: "Origin" }])));
    expect(useExploreStore.getState().query).toBe("bole");
  });

  it("does nothing before the detail has loaded", () => {
    useExploreStore.getState().openRoute("r1", "direct");
    renderHook(() => useDirectOpenLabel(null));
    expect(useExploreStore.getState().query).toBe("");
  });
});
