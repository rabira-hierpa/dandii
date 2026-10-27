// @vitest-environment jsdom
import { renderHook, cleanup } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi, afterEach } from "vitest";
import { useExploreActions } from "@/features/map/hooks/use-explore-actions";
import { routeHoverCache } from "@/features/map/lib/route-hover-cache";
import { useDirectionsStore } from "@/features/map/stores/directions-store";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useMapStore } from "@/stores/map-store";
import type { RouteHoverPreview, StopSearchResult } from "@/types/map";

const ga = vi.hoisted(() => ({
  selectRoute: vi.fn(),
  selectStop: vi.fn(),
  useMyLocation: vi.fn(),
}));
const recordSearch = vi.hoisted(() => vi.fn());
vi.mock("@/lib/gtag", () => ({ ga }));
vi.mock("@/lib/recent-searches", () => ({ recordSearch }));

const camera = { flyTo: vi.fn(), fitCoordinates: vi.fn() };
const stop: StopSearchResult = { id: "s1", name: "Bole", lat: 9, lon: 38.7 };

function setup() {
  return renderHook(() =>
    useExploreActions({ camera, operatorByRouteId: new Map([["r1", "SHEGER"]]) }),
  ).result.current;
}

beforeEach(() => {
  vi.clearAllMocks();
  routeHoverCache.clear();
  useExploreStore.setState(useExploreStore.getInitialState());
  useMapStore.setState(useMapStore.getInitialState());
  useDirectionsStore.setState(useDirectionsStore.getInitialState());
});

afterEach(cleanup);

describe("selectRoute", () => {
  it("opens the route and reports its operator to analytics", () => {
    setup().selectRoute("r1");
    expect(useMapStore.getState().selectedRouteId).toBe("r1");
    expect(ga.selectRoute).toHaveBeenCalledWith("r1", "SHEGER");
  });

  it("from search: remembers the query and leaves the box alone", () => {
    useExploreStore.setState({ query: "bole" });
    setup().selectRoute("r1", { fromSearch: true });
    expect(recordSearch).toHaveBeenCalledWith("bole");
    expect(useExploreStore.getState().detailSource).toBe("search");
    expect(useExploreStore.getState().query).toBe("bole");
  });

  it("from search: does not remember a query too short to be a search", () => {
    useExploreStore.setState({ query: "b" });
    setup().selectRoute("r1", { fromSearch: true });
    expect(recordSearch).not.toHaveBeenCalled();
  });

  it("direct open: labels the box from the hover cache straight away", () => {
    routeHoverCache.set("r1", { stops: [{ name: "Origin" }] } as RouteHoverPreview);
    setup().selectRoute("r1");
    expect(useExploreStore.getState().detailSource).toBe("direct");
    expect(useExploreStore.getState().query).toBe("Origin");
  });

  it("direct open without a cached preview leaves the box for the detail load to fill", () => {
    setup().selectRoute("r1");
    expect(useExploreStore.getState().query).toBe("");
  });
});

describe("selectStop", () => {
  it("opens the stop and flies the camera to it", () => {
    setup().selectStop(stop);
    expect(useExploreStore.getState().selectedStop).toEqual(stop);
    expect(camera.flyTo).toHaveBeenCalledWith(stop, { zoom: 15 });
    expect(useExploreStore.getState().query).toBe("Bole");
  });

  it("from search keeps the user's query", () => {
    useExploreStore.setState({ query: "bol" });
    setup().selectStop(stop, { fromSearch: true });
    expect(useExploreStore.getState().query).toBe("bol");
  });
});

describe("openDirectionsTo", () => {
  it("sets the destination and switches tab", () => {
    setup().openDirectionsTo(stop);
    expect(useDirectionsStore.getState().to).toEqual(stop);
    expect(useExploreStore.getState().tab).toBe("directions");
  });
});

describe("changeTab", () => {
  it("drops the planned journey when returning to Explore", () => {
    useDirectionsStore.setState({ results: [] });
    setup().changeTab("explore");
    expect(useDirectionsStore.getState().results).toBeNull();
  });

  it("keeps it when moving to Directions", () => {
    useDirectionsStore.setState({ results: [] });
    setup().changeTab("directions");
    expect(useDirectionsStore.getState().results).toEqual([]);
  });
});

describe("locate", () => {
  it("records the position and flies to it", () => {
    setup().locate({ lat: 9, lon: 38.7 });
    expect(ga.useMyLocation).toHaveBeenCalled();
    expect(useExploreStore.getState().myLocation).toEqual({ lat: 9, lon: 38.7 });
    expect(camera.flyTo).toHaveBeenCalledWith({ lat: 9, lon: 38.7 }, { zoom: 15, duration: 900 });
  });
});
