// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DetailSection } from "@/features/map/components/detail-section";
import { useExploreStore } from "@/features/map/stores/explore-store";
import { useMapStore } from "@/stores/map-store";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/features/map/components/selection-detail", () => ({
  SelectionDetail: () => <div>selection</div>,
}));

beforeEach(() => {
  useExploreStore.setState(useExploreStore.getInitialState());
  useMapStore.setState(useMapStore.getInitialState());
});
afterEach(cleanup);

describe("DetailSection", () => {
  it("offers 'back to results' after a search open", () => {
    useExploreStore.getState().openRoute("r1", "search");
    render(<DetailSection />);
    expect(screen.getByRole("button", { name: /backToResults/ })).toBeTruthy();
  });

  it("offers 'close' after a direct open, where there are no results to go back to", () => {
    useExploreStore.getState().openRoute("r1", "direct");
    render(<DetailSection />);
    expect(screen.getByRole("button", { name: /close/ })).toBeTruthy();
  });

  it("clears the selection on click", () => {
    useExploreStore.getState().openRoute("r1", "search");
    render(<DetailSection />);
    fireEvent.click(screen.getByRole("button"));
    expect(useMapStore.getState().selectedRouteId).toBeNull();
    expect(useExploreStore.getState().detailSource).toBeNull();
  });

  it("is hidden on desktop for a search open, which uses the side column instead", () => {
    useExploreStore.getState().openRoute("r1", "search");
    const { container } = render(<DetailSection />);
    expect((container.firstChild as HTMLElement).className).toContain("sm:hidden");
  });

  it("stays visible on desktop for a direct open", () => {
    useExploreStore.getState().openRoute("r1", "direct");
    const { container } = render(<DetailSection />);
    expect((container.firstChild as HTMLElement).className).not.toContain("sm:hidden");
  });
});
