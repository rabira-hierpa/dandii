// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import { SheetContent } from "@/features/map/components/sheet-content";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useLibraryStore } from "@/features/map/stores/library-store";
import { renderWithMapView } from "@/features/map/test/render-with-map-view";
import type { AccountData } from "@/lib/account";

vi.mock("@/features/map/components/panel-header", () => ({ PanelHeader: () => <div>header</div> }));
vi.mock("@/features/map/components/explore-panel", () => ({ ExplorePanel: () => <div>explore</div> }));
vi.mock("@/features/map/components/directions-panel", () => ({ DirectionsPanel: () => <div>directions</div> }));
vi.mock("@/features/map/components/library-icon-rail", () => ({
  LibraryIconRail: (p: { unseenCount: number; signedIn: boolean }) => (
    <div>rail:{p.unseenCount}:{String(p.signedIn)}</div>
  ),
}));

beforeEach(() => {
  useExploreStore.setState(useExploreStore.getInitialState());
  useLibraryStore.setState(useLibraryStore.getInitialState());
});
afterEach(cleanup);

describe("SheetContent", () => {
  it("shows the Explore panel by default, under the header", () => {
    renderWithMapView(<SheetContent />);
    expect(screen.getByText("header")).toBeTruthy();
    expect(screen.getByText("explore")).toBeTruthy();
    expect(screen.queryByText("directions")).toBeNull();
  });

  it("swaps to the Directions panel on the Directions tab", () => {
    useExploreStore.getState().setTab("directions");
    renderWithMapView(<SheetContent />);
    expect(screen.getByText("directions")).toBeTruthy();
    expect(screen.queryByText("explore")).toBeNull();
  });

  it("only mounts the library rail while it is open, with the unseen count", () => {
    const closed = renderWithMapView(<SheetContent />);
    expect(screen.queryByText(/rail:/)).toBeNull();
    closed.unmount();

    useLibraryStore.getState().toggle(true);
    renderWithMapView(<SheetContent />, { signedIn: true, account: { unseenCount: 4 } as AccountData });
    expect(screen.getByText("rail:4:true")).toBeTruthy();
  });
});
