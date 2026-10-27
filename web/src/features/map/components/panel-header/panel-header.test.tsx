// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import { PanelHeader } from "@/features/map/components/panel-header";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useLibraryStore } from "@/features/map/stores/library-store";
import { renderWithMapView } from "@/features/map/test/render-with-map-view";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/components/foundations/logo/dandii-logo", () => ({ DandiiLogo: () => <span>logo</span> }));

beforeEach(() => {
  useExploreStore.setState(useExploreStore.getInitialState());
  useLibraryStore.setState(useLibraryStore.getInitialState());
});
afterEach(cleanup);

describe("PanelHeader", () => {
  it("highlights the active tab", () => {
    renderWithMapView(<PanelHeader />);
    expect(screen.getByRole("button", { name: "explore" }).className).toContain("text-[#1A73E8]");
    expect(screen.getByRole("button", { name: "directions" }).className).not.toContain("text-[#1A73E8]");
  });

  it("switches tab through the shared action, so leaving Directions resets the journey", () => {
    const { value } = renderWithMapView(<PanelHeader />);
    fireEvent.click(screen.getByRole("button", { name: "directions" }));
    expect(value.actions.changeTab).toHaveBeenCalledWith("directions");
  });

  it("opens the library on Saved for a signed-in user", () => {
    renderWithMapView(<PanelHeader />, { signedIn: true });
    fireEvent.click(screen.getByRole("button", { name: "Open library" }));
    expect(useLibraryStore.getState()).toMatchObject({ open: true, section: "saved" });
  });

  it("opens the library on Recent for a visitor", () => {
    renderWithMapView(<PanelHeader />, { signedIn: false });
    fireEvent.click(screen.getByRole("button", { name: "Open library" }));
    expect(useLibraryStore.getState()).toMatchObject({ open: true, section: "recent" });
  });
});
