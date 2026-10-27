import { beforeEach, describe, expect, it } from "vitest";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useMapStore } from "@/stores/map-store";
import type { StopSearchResult } from "@/types/map";

const stop: StopSearchResult = { id: "s1", name: "Bole", lat: 9.0, lon: 38.7 };

function reset() {
  useExploreStore.setState(useExploreStore.getInitialState());
  useMapStore.setState(useMapStore.getInitialState());
}

beforeEach(reset);

describe("openRoute", () => {
  it("selects the route in the shared map store and raises the sheet", () => {
    useMapStore.getState().setSheetSnap("collapsed");
    useExploreStore.getState().openRoute("r1", "search");

    expect(useMapStore.getState().selectedRouteId).toBe("r1");
    expect(useMapStore.getState().sheetSnap).toBe("half");
    expect(useExploreStore.getState().detailSource).toBe("search");
  });

  it("replaces an open stop, clears the hover and re-expands a collapsed panel", () => {
    useExploreStore.setState({ selectedStop: stop, hoveredRouteId: "r9", collapsed: true });
    useExploreStore.getState().openRoute("r1", "direct");

    const state = useExploreStore.getState();
    expect(state.selectedStop).toBeNull();
    expect(state.hoveredRouteId).toBeNull();
    expect(state.collapsed).toBe(false);
  });
});

describe("openStop", () => {
  it("replaces an open route and bumps the bounce key each time", () => {
    useMapStore.getState().setSelectedRouteId("r1");
    useExploreStore.getState().openStop(stop, "search");
    useExploreStore.getState().openStop(stop, "search");

    expect(useMapStore.getState().selectedRouteId).toBeNull();
    expect(useExploreStore.getState().selectedStop).toEqual(stop);
    expect(useExploreStore.getState().stopBounceKey).toBe(2);
  });
});

describe("typeQuery", () => {
  it("only updates the text when nothing is open", () => {
    useExploreStore.getState().typeQuery("bol");
    expect(useExploreStore.getState().query).toBe("bol");
  });

  it("leaves a direct detail and starts a search", () => {
    useExploreStore.getState().openRoute("r1", "direct");
    useExploreStore.getState().typeQuery("bole");

    expect(useMapStore.getState().selectedRouteId).toBeNull();
    expect(useExploreStore.getState().detailSource).toBeNull();
    expect(useExploreStore.getState().query).toBe("bole");
  });

  it("keeps a search-opened detail beside the results while typing", () => {
    useExploreStore.getState().openRoute("r1", "search");
    useExploreStore.getState().typeQuery("bole");

    expect(useMapStore.getState().selectedRouteId).toBe("r1");
    expect(useExploreStore.getState().detailSource).toBe("search");
  });
});

describe("clearSelection", () => {
  it("clears the box after a direct open, where the text was only a label", () => {
    useExploreStore.setState({ query: "Origin stop" });
    useExploreStore.getState().openRoute("r1", "direct");
    useExploreStore.getState().clearSelection();

    expect(useExploreStore.getState().query).toBe("");
    expect(useMapStore.getState().selectedRouteId).toBeNull();
  });

  it("keeps the search text after a search open so the results come back", () => {
    useExploreStore.setState({ query: "bole" });
    useExploreStore.getState().openStop(stop, "search");
    useExploreStore.getState().clearSelection();

    expect(useExploreStore.getState().query).toBe("bole");
    expect(useExploreStore.getState().selectedStop).toBeNull();
    expect(useExploreStore.getState().detailSource).toBeNull();
  });
});

describe("toggleOperatorFilter", () => {
  it("adds then removes an agency", () => {
    useExploreStore.getState().toggleOperatorFilter("SHEGER");
    expect(useExploreStore.getState().operatorFilter).toEqual(["SHEGER"]);
    useExploreStore.getState().toggleOperatorFilter("SHEGER");
    expect(useExploreStore.getState().operatorFilter).toEqual([]);
  });
});
