// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { SideDetailColumn } from "@/features/map/components/side-detail-column";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useLibraryStore } from "@/features/map/stores/library-store";
import { renderWithMapView } from "@/features/map/test/render-with-map-view";
import { useMapStore } from "@/stores/map-store";
import type { RouteDetail } from "@/types/map";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/features/map/components/selection-detail", () => ({
  SelectionDetail: () => <div>selection</div>,
}));

const detail = { id: "r1" } as RouteDetail;

beforeEach(() => {
  useExploreStore.setState(useExploreStore.getInitialState());
  useLibraryStore.setState(useLibraryStore.getInitialState());
  useMapStore.setState(useMapStore.getInitialState());
});
afterEach(cleanup);

describe("SideDetailColumn", () => {
  it("renders only for a detail that was opened from search", () => {
    useExploreStore.getState().openRoute("r1", "direct");
    const direct = renderWithMapView(<SideDetailColumn />, { detail });
    expect(direct.container.firstChild).toBeNull();
    direct.unmount();

    useExploreStore.getState().openRoute("r1", "search");
    renderWithMapView(<SideDetailColumn />, { detail });
    expect(screen.getByText("selection")).toBeTruthy();
  });

  it("renders for a searched stop even with no route detail", () => {
    useExploreStore.getState().openStop({ id: "s", name: "S", lat: 0, lon: 0 }, "search");
    renderWithMapView(<SideDetailColumn />);
    expect(screen.getByText("selection")).toBeTruthy();
  });

  it("is hidden on the Directions tab and when nothing is open", () => {
    useExploreStore.getState().openRoute("r1", "search");
    useExploreStore.getState().setTab("directions");
    const onDirections = renderWithMapView(<SideDetailColumn />, { detail });
    expect(onDirections.container.firstChild).toBeNull();
    onDirections.unmount();

    useExploreStore.setState(useExploreStore.getInitialState());
    const idle = renderWithMapView(<SideDetailColumn />);
    expect(idle.container.firstChild).toBeNull();
  });

  it("sits further right when the library rail is open", () => {
    useExploreStore.getState().openRoute("r1", "search");
    const closed = renderWithMapView(<SideDetailColumn />, { detail });
    expect((closed.container.firstChild as HTMLElement).className).toContain("left-[26rem]");
    closed.unmount();

    useLibraryStore.getState().toggle(true);
    const open = renderWithMapView(<SideDetailColumn />, { detail });
    expect((open.container.firstChild as HTMLElement).className).toContain("left-[29rem]");
  });

  it("goes back to the results", () => {
    useExploreStore.getState().openRoute("r1", "search");
    renderWithMapView(<SideDetailColumn />, { detail });
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(useExploreStore.getState().detailSource).toBeNull();
  });
});
