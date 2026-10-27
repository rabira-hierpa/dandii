// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { SearchResults } from "@/features/map/components/search-results";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { renderWithMapView } from "@/features/map/test/render-with-map-view";
import { useMapStore } from "@/stores/map-store";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: { count?: number }) =>
    values?.count ? `${values.count} ${key}` : key,
  useLocale: () => "en",
}));

const searchResults = {
  routes: [
    { id: "r1", shortName: "AB01", longName: "Tafo ↔ Piassa", operatorCode: "ANBESSA" as const },
  ],
  stops: [
    { id: "s1", name: "Bole", lat: 9, lon: 38.7, count: 3 },
    { id: "s2", name: "Bole Bridge", lat: 9, lon: 38.7 },
  ],
};

beforeEach(() => {
  useExploreStore.setState(useExploreStore.getInitialState());
  useMapStore.setState(useMapStore.getInitialState());
});
afterEach(cleanup);

describe("SearchResults", () => {
  it("lists routes and stops under their headings", () => {
    renderWithMapView(<SearchResults />, { searchResults });
    expect(screen.getByText("routes")).toBeTruthy();
    expect(screen.getByText("stops")).toBeTruthy();
    expect(screen.getByText("Tafo ↔ Piassa")).toBeTruthy();
    expect(screen.getByText("Bole Bridge")).toBeTruthy();
  });

  it("omits a heading when its list is empty", () => {
    renderWithMapView(<SearchResults />, { searchResults: { routes: [], stops: searchResults.stops } });
    expect(screen.queryByText("routes")).toBeNull();
  });

  it("badges a name shared by several feed stops", () => {
    renderWithMapView(<SearchResults />, { searchResults });
    expect(screen.getByText("3 stopsCount")).toBeTruthy();
  });

  it("opens a route or stop as a search-sourced selection", () => {
    const { value } = renderWithMapView(<SearchResults />, { searchResults });
    fireEvent.click(screen.getByText("Tafo ↔ Piassa"));
    expect(value.actions.selectRoute).toHaveBeenCalledWith("r1", { fromSearch: true });
    fireEvent.click(screen.getByText("Bole Bridge"));
    expect(value.actions.selectStop).toHaveBeenCalledWith(searchResults.stops[1], { fromSearch: true });
  });

  it("previews a route on the map while the pointer is over its row", () => {
    renderWithMapView(<SearchResults />, { searchResults });
    const row = screen.getByText("Tafo ↔ Piassa");
    fireEvent.mouseEnter(row.closest("button") as HTMLElement);
    expect(useExploreStore.getState().hoveredRouteId).toBe("r1");
    fireEvent.mouseLeave(row.closest("button") as HTMLElement);
    expect(useExploreStore.getState().hoveredRouteId).toBeNull();
  });

  it("highlights the open route's row", () => {
    useMapStore.getState().setSelectedRouteId("r1");
    renderWithMapView(<SearchResults />, { searchResults });
    expect((screen.getByText("Tafo ↔ Piassa").closest("button") as HTMLElement).className).toContain("bg-[#E8F0FE]");
  });

  it("hides on mobile while a detail is open, so the detail has the sheet", () => {
    useExploreStore.setState({ selectedStop: searchResults.stops[0] });
    const { container } = renderWithMapView(<SearchResults />, { searchResults });
    expect((container.firstChild as HTMLElement).className).toContain("max-sm:hidden");
  });
});
