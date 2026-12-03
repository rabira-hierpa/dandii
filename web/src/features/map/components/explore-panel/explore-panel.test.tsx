// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import { ExplorePanel } from "@/features/map/components/explore-panel";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useLibraryStore } from "@/features/map/stores/library-store";
import { renderWithMapView } from "@/features/map/test/render-with-map-view";
import type { RouteDetail } from "@/types/map";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/lib/recent-searches", () => ({ useRecentSearches: () => [] }));
vi.mock("@/features/map/components/search-field", () => ({ SearchField: () => <div>field</div> }));
vi.mock("@/features/map/components/agency-filter", () => ({ AgencyFilter: () => <div>agencies</div> }));
vi.mock("@/features/map/components/search-results", () => ({ SearchResults: () => <div>results</div> }));
vi.mock("@/features/map/components/detail-section", () => ({ DetailSection: () => <div>detail</div> }));
vi.mock("@/features/map/components/operator-legend", () => ({ OperatorLegend: () => <div>legend</div> }));
vi.mock("@/features/map/components/library-panel", () => ({
  LibraryPanel: (p: { section: string }) => <div>library:{p.section}</div>,
}));

const matches = { routes: [{ id: "r1" }], stops: [] } as never;

beforeEach(() => {
  useExploreStore.setState(useExploreStore.getInitialState());
  useLibraryStore.setState(useLibraryStore.getInitialState());
});
afterEach(cleanup);

const shown = (text: string) => screen.queryByText(text) !== null;

describe("ExplorePanel", () => {
  it("shows the search box and the legend on the idle map", () => {
    renderWithMapView(<ExplorePanel />);
    expect(shown("field")).toBe(true);
    expect(shown("legend")).toBe(true);
    expect(shown("agencies")).toBe(false);
    expect(shown("results")).toBe(false);
  });

  it("with a real query: agency chips and results, no legend", () => {
    useExploreStore.setState({ query: "bole" });
    renderWithMapView(<ExplorePanel />, { searchResults: matches });
    expect(shown("agencies")).toBe(true);
    expect(shown("results")).toBe(true);
    expect(shown("legend")).toBe(false);
  });

  it("with a query that matches nothing: the empty message, not an empty list", () => {
    useExploreStore.setState({ query: "zzzz" });
    renderWithMapView(<ExplorePanel />);
    expect(shown("noResults")).toBe(true);
    expect(shown("results")).toBe(false);
  });

  it("ignores the box after a direct open, where it only holds a label", () => {
    useExploreStore.getState().openRoute("r1", "direct");
    useExploreStore.setState({ query: "Origin stop" });
    renderWithMapView(<ExplorePanel />, { detail: { id: "r1" } as RouteDetail });
    expect(shown("agencies")).toBe(false);
    expect(shown("noResults")).toBe(false);
    expect(shown("detail")).toBe(true);
  });

  it("shows the detail and hides the legend while something is open", () => {
    useExploreStore.setState({ selectedStop: { id: "s", name: "S", lat: 0, lon: 0 } });
    renderWithMapView(<ExplorePanel />);
    expect(shown("detail")).toBe(true);
    expect(shown("legend")).toBe(false);
  });

  it("shows the library body when a section is open and nothing else is going on", () => {
    useLibraryStore.getState().toggle(true);
    renderWithMapView(<ExplorePanel />);
    expect(shown("library:saved")).toBe(true);
    expect(shown("legend")).toBe(false);
  });

  it("hides the library body once the user starts typing", () => {
    useLibraryStore.getState().toggle(true);
    useExploreStore.setState({ query: "bole" });
    renderWithMapView(<ExplorePanel />, { searchResults: matches });
    expect(shown("library:saved")).toBe(false);
  });
});
